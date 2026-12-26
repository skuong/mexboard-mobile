import type {
	FileOffer,
	FileOfferOutcome,
} from '@/features/file-transfers/lib/file-transfer-protocol';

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
export type ClientMessage =
	| {
			type: 'clip';
			content: string;
			encrypted: boolean;
			/** The devices to send it to. Left out, it goes to all of the user's devices. */
			toDeviceIds?: string[];
	  }
	/** A sealed message for the user's other connected devices. The server never stores it. */
	| { type: 'relay'; payload: string; toDeviceIds?: string[] };

/** What to send: the clip's text (or sealed clip) and, optionally, the chosen devices. */
export type OutgoingClip = Omit<Extract<ClientMessage, { type: 'clip' }>, 'type'>;

/** A sealed relay message and, optionally, the devices to send it to. */
export type OutgoingRelay = Omit<Extract<ClientMessage, { type: 'relay' }>, 'type'>;

/** A new device asking for the sync key (see sync-encryption/lib/answer-key-requests.ts). */
export type KeyRequest = { id: string; deviceName: string; publicKey: string; expiresAt: number };

export type ServerMessage =
	/** Files sent to this phone are ready to download (see file-transfers). */
	| { v: 1; type: 'file-offer'; offer: FileOffer }
	/** The sender took back files this phone hadn't downloaded yet. */
	| { v: 1; type: 'file-withdrawn'; transferId: string }
	/** One of the devices finished with files this phone sent. */
	| { v: 1; type: 'file-delivery'; transferId: string; deviceId: string; outcome: FileOfferOutcome }
	| { v: 1; type: 'clip'; clip: SyncedClip }
	/** A sealed message another device sent while this phone was connected (see features/relay). */
	| { v: 1; type: 'relay'; fromDeviceId: string; payload: string }
	/** The account's sync key id, or null when encryption is off. */
	| { v: 1; type: 'encryption'; keyId: string | null }
	| { v: 1; type: 'clip-rejected'; reason: string }
	| { v: 1; type: 'key-request'; request: KeyRequest }
	| { v: 1; type: 'key-request-closed'; id: string }
	/** Another device took this phone off the account. The connection closes next. */
	| { v: 1; type: 'device-removed' };
