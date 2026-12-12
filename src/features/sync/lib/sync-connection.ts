import { parseServerMessage } from '@/features/sync/lib/parse-server-message';
import type { ClientMessage, ServerMessage } from '@/features/sync/lib/sync-protocol';

export type SyncStatus = 'live' | 'connecting' | 'offline' | 'needs-plan';

type SyncConnectionOptions = {
	url: string;
	bearerToken: string;
	/** Asked on every (re)connect: the server sends clips that arrived after this time. */
	getCatchUpSince: () => number;
	onStatusChange: (status: SyncStatus) => void;
	onMessage: (message: ServerMessage) => void;
};

const FIRST_RETRY_DELAY_MS = 1_000;
const MAX_RETRY_DELAY_MS = 30_000;

/** A WebSocket to the sync server that reconnects with exponential backoff until stopped. */
export class SyncConnection {
	private socket: WebSocket | null = null;
	private retryAttempt = 0;
	private retryTimer: ReturnType<typeof setTimeout> | undefined;
	private isStopped = true;

	constructor(private readonly options: SyncConnectionOptions) {}

	start() {
		this.isStopped = false;
		this.openSocket();
	}

	stop() {
		this.isStopped = true;
		clearTimeout(this.retryTimer);
		this.socket?.close();
		this.socket = null;
		this.options.onStatusChange('offline');
	}

	/** Returns false when not connected, so the caller can tell the user. */
	sendClip(content: string): boolean {
		return this.send({ type: 'clip', content });
	}

	private send(message: ClientMessage): boolean {
		if (this.socket?.readyState !== WebSocket.OPEN) return false;
		this.socket.send(JSON.stringify(message));
		return true;
	}

	private openSocket() {
		this.options.onStatusChange('connecting');

		// React Native's WebSocket accepts headers as a third argument (browsers don't).
		const ReactNativeWebSocket = WebSocket as unknown as new (
			url: string,
			protocols: string[] | undefined,
			options: { headers: Record<string, string> },
		) => WebSocket;
		const socket = new ReactNativeWebSocket(this.options.url, undefined, {
			headers: { Authorization: `Bearer ${this.options.bearerToken}` },
		});

		socket.onopen = () => {
			this.retryAttempt = 0;
			this.options.onStatusChange('live');
			this.send({ type: 'hello', since: this.options.getCatchUpSince() });
		};
		socket.onmessage = (event) => {
			const message = typeof event.data === 'string' ? parseServerMessage(event.data) : null;
			if (message) this.options.onMessage(message);
		};
		socket.onclose = () => {
			if (this.socket !== socket || this.isStopped) return;
			this.socket = null;
			this.scheduleRetry();
		};

		this.socket = socket;
	}

	private scheduleRetry() {
		this.options.onStatusChange('connecting');
		const backoff = Math.min(MAX_RETRY_DELAY_MS, FIRST_RETRY_DELAY_MS * 2 ** this.retryAttempt);
		const jitter = Math.random() * 500;
		this.retryAttempt += 1;
		this.retryTimer = setTimeout(() => this.openSocket(), backoff + jitter);
	}
}
