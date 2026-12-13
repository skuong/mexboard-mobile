import type { SyncedClip } from '@/features/sync/lib/sync-protocol';
import { getUsableSyncKey, useSyncEncryptionStore } from '../sync-encryption-store';
import { openClip, sealClip } from './sealed-clip';

/**
 * What to send for a clip: sealed when encryption is on, plain when it's off,
 * and null while the setting is unknown or this phone waits for approval.
 */
export function prepareOutgoingClip(text: string): { content: string; encrypted: boolean } | null {
	const { account } = useSyncEncryptionStore.getState();
	if (account.state === 'off') return { content: text, encrypted: false };
	const key = getUsableSyncKey();
	return key ? { content: sealClip(key, text), encrypted: true } : null;
}

/**
 * The clip with its text opened, or null if it should be dropped: a sealed
 * clip that doesn't open, or plain text while encryption is on, so the server
 * can't slip text onto this phone.
 */
export function openIncomingClip(clip: SyncedClip): SyncedClip | null {
	if (!clip.encrypted) {
		return useSyncEncryptionStore.getState().account.state === 'off' ? clip : null;
	}
	const key = getUsableSyncKey();
	if (!key) return null;
	try {
		return { ...clip, content: openClip(key, clip.content), encrypted: false };
	} catch (error) {
		console.warn('Dropped a synced clip that did not open', error);
		return null;
	}
}
