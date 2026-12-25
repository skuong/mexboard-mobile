import type { Clip } from '@/features/clipboard/clip';
import { detectClipKind } from '@/features/clipboard/lib/detect-clip-kind';
import type { SyncedClip } from '@/features/sync/lib/sync-protocol';
import { createRandomId } from '@/lib/create-random-id';

/** A clip from another device, with the id and time the server gave it. */
export function createReceivedClip(syncedClip: SyncedClip, accountId: string | null): Clip {
	return {
		id: syncedClip.id,
		content: syncedClip.content,
		kind: detectClipKind(syncedClip.content),
		direction: 'received',
		fromDeviceId: syncedClip.fromDeviceId,
		createdAt: syncedClip.createdAt,
		isPinned: false,
		accountId,
	};
}

/** A clip sent from this phone, or only saved on it, with a local id and time. */
export function createLocalClip(
	content: string,
	direction: 'sent' | 'saved',
	accountId: string | null,
): Clip {
	return {
		id: createRandomId(),
		content,
		kind: detectClipKind(content),
		direction,
		fromDeviceId: null,
		createdAt: Date.now(),
		isPinned: false,
		accountId,
	};
}
