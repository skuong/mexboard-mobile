import type {
	FileOffer,
	FileOfferOutcome,
} from '@/features/file-transfers/lib/file-transfer-protocol';

export const MAX_CLIP_CONTENT_LENGTH = 256 * 1024;

export type SyncedClip = {
	id: string;
	content: string;
	encrypted: boolean;
	fromDeviceId: string;
	createdAt: number;
};

export type ClientMessage =
	| {
			type: 'clip';
			content: string;
			encrypted: boolean;
			toDeviceIds?: string[];
	  }
	| { type: 'relay'; payload: string; toDeviceIds?: string[] };

export type OutgoingClip = Omit<Extract<ClientMessage, { type: 'clip' }>, 'type'>;

export type OutgoingRelay = Omit<Extract<ClientMessage, { type: 'relay' }>, 'type'>;

export type KeyRequest = { id: string; deviceName: string; publicKey: string; expiresAt: number };

export type ServerMessage =
	| { v: 1; type: 'file-offer'; offer: FileOffer }
	| { v: 1; type: 'file-withdrawn'; transferId: string }
	| { v: 1; type: 'file-delivery'; transferId: string; deviceId: string; outcome: FileOfferOutcome }
	| { v: 1; type: 'clip'; clip: SyncedClip }
	| { v: 1; type: 'relay'; fromDeviceId: string; payload: string }
	| { v: 1; type: 'encryption'; keyId: string | null }
	| { v: 1; type: 'clip-rejected'; reason: string }
	| { v: 1; type: 'key-request'; request: KeyRequest }
	| { v: 1; type: 'key-request-closed'; id: string }
	| { v: 1; type: 'device-removed'; wasAccountDeleted: boolean };
