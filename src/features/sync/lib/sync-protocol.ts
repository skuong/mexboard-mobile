/**
 * Messages exchanged with the sync server over the WebSocket (`protocol=json`).
 * Mirrors apps/hono/features/realtime-sync/lib/sync-protocol.ts in skuong/mexboard.com.
 */

/** The server ignores longer clips (in characters, as `string.length` counts them). */
export const MAX_CLIP_CONTENT_LENGTH = 256 * 1024;

export type SyncedClip = {
	id: string;
	content: string;
	fromDeviceId: string;
	/** Milliseconds since the epoch, set by the server. */
	createdAt: number;
};

export type ClientMessage =
	| { type: 'clip'; content: string }
	/** Asks for the clips that arrived after `since` (ms since the epoch). */
	| { type: 'hello'; since: number };

export type ServerMessage =
	| { v: 1; type: 'clip'; clip: SyncedClip }
	/** Clips that arrived while this device was away, oldest first. */
	| { v: 1; type: 'backlog'; clips: SyncedClip[] };
