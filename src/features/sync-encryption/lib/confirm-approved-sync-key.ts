import { getUnconfirmedSyncKey, useSyncEncryptionStore } from '../sync-encryption-store';
import { saveSyncKey } from './sync-key-storage';

/**
 * The user saw that this phone's security code matches one on a device that
 * already had the key. The key is saved and clips start syncing.
 */
export async function confirmApprovedSyncKey(): Promise<void> {
	const key = getUnconfirmedSyncKey();
	if (!key) throw new Error('There is no approved key to confirm');
	await saveSyncKey(key);
	const store = useSyncEncryptionStore.getState();
	store.setLocalKey(key);
	store.setUnconfirmedKey(null);
}

/**
 * The codes didn't match: the key may not have come from the user's own
 * device. It is dropped, and this phone can ask for the key again.
 */
export function rejectApprovedSyncKey(): void {
	useSyncEncryptionStore.getState().setUnconfirmedKey(null);
}
