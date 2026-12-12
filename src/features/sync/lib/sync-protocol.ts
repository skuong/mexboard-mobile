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

/**
 * The server also understands `hello` and answers it with a `backlog` of missed clips.
 * The app doesn't send it: clips sent while the app is closed reach it as notifications.
 */
export type ClientMessage = { type: 'clip'; content: string };

export type ServerMessage = { v: 1; type: 'clip'; clip: SyncedClip };
