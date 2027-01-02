import type { SyncedClip } from '@/features/sync/lib/sync-protocol';
import { openIncomingClip } from '@/features/sync-encryption/lib/encrypt-synced-clips';

export type NotifiedClipLookup =
	| { status: 'found'; clip: SyncedClip }
	| { status: 'expired' }
	| { status: 'unreadable' };

export function findNotifiedClip(listedClips: SyncedClip[], clipId: string): NotifiedClipLookup {
	const listedClip = listedClips.find((clip) => clip.id === clipId);
	if (!listedClip) return { status: 'expired' };

	const openedClip = openIncomingClip({ ...listedClip, encrypted: listedClip.encrypted === true });
	return openedClip ? { status: 'found', clip: openedClip } : { status: 'unreadable' };
}
