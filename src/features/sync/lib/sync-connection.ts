import { readClipTextFromMessage } from '@/features/sync/lib/read-clip-text-from-message';

export type SyncStatus = 'live' | 'connecting' | 'offline' | 'needs-plan';

type SyncConnectionOptions = {
	url: string;
	bearerToken: string;
	onStatusChange: (status: SyncStatus) => void;
	onClipText: (text: string) => void;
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
	sendText(text: string): boolean {
		if (this.socket?.readyState !== WebSocket.OPEN) return false;
		this.socket.send(text);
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
		};
		socket.onmessage = (event) => {
			if (typeof event.data !== 'string') return;
			const text = readClipTextFromMessage(event.data);
			if (text !== null) this.options.onClipText(text);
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
