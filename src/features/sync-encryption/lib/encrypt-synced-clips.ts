import type { SyncedClip } from '@/features/sync/lib/sync-protocol';
import { allowsPlainText, getUsableSyncKey } from '../sync-encryption-store';
import { openClip, sealClip } from './sealed-clip';

/**
 * What to send for a clip: sealed when encryption is on, plain when the user
 * turned it off on this phone, and null otherwise: while the setting is
 * unknown, while this phone waits for approval, or when only the server says
 * encryption is off.
 */
export function prepareOutgoingClip(text: string): { content: string; encrypted: boolean } | null {
	if (allowsPlainText()) return { content: text, encrypted: false };
	const key = getUsableSyncKey();
	return key ? { content: sealClip(key, text), encrypted: true } : null;
}

/**
 * The clip with its text opened, or null if it should be dropped: a sealed
 * clip that doesn't open, or plain text unless the user turned encryption off
 * on this phone, so the server can't slip text onto it.
 */
export function openIncomingClip(clip: SyncedClip): SyncedClip | null {
	if (!clip.encrypted) {
		return allowsPlainText() ? clip : null;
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
