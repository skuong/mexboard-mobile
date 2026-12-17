/**
 * Messages exchanged with the sync server over the WebSocket (`protocol=json`).
 * Mirrors apps/hono/features/realtime-sync/lib/sync-protocol.ts in skuong/mexboard.com.
 */

/** The server ignores longer clips (in characters, as `string.length` counts them). */
export const MAX_CLIP_CONTENT_LENGTH = 256 * 1024;

export type SyncedClip = {
	id: string;
	/** The clip's text, or a sealed clip when `encrypted` is true. */
	content: string;
	/** True when only the user's devices can read `content`. */
	encrypted: boolean;
	fromDeviceId: string;
	/** Milliseconds since the epoch, set by the server. */
	createdAt: number;
};

/**
 * The server also understands `hello` and answers it with a `backlog` of missed clips.
 * The app doesn't send it: clips sent while the app is closed reach it as notifications.
 */
export type ClientMessage = {
	type: 'clip';
	content: string;
	encrypted: boolean;
	/** The devices to send it to. Left out, it goes to all of the user's devices. */
	toDeviceIds?: string[];
};

/** What to send: the clip's text (or sealed clip) and, optionally, the chosen devices. */
export type OutgoingClip = Omit<ClientMessage, 'type'>;

/** A new device asking for the sync key (see sync-encryption/lib/answer-key-requests.ts). */
export type KeyRequest = { id: string; deviceName: string; publicKey: string; expiresAt: number };

export type ServerMessage =
	| { v: 1; type: 'clip'; clip: SyncedClip }
	/** The account's sync key id, or null when encryption is off. */
	| { v: 1; type: 'encryption'; keyId: string | null }
	| { v: 1; type: 'clip-rejected'; reason: string }
	| { v: 1; type: 'key-request'; request: KeyRequest }
	| { v: 1; type: 'key-request-closed'; id: string };
