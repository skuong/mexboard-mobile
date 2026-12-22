import { useSyncEncryptionStore } from '../sync-encryption-store';
import { recordAccountKeyId } from './record-account-key-id';
import { fetchAccountKeyId } from './sync-encryption-api';
import { loadSyncKey, loadTurnedOffHere } from './sync-key-storage';

/**
 * Loads this phone's key and the account's encryption setting, for work that
 * runs without the app's sync connection, such as the Send clipboard tile.
 * Unlike prepareSyncEncryption, it never makes a key.
 */
export async function restoreSyncEncryption(sessionToken: string): Promise<void> {
	const { setLocalKey, setTurnedOffHere } = useSyncEncryptionStore.getState();
	setLocalKey(await loadSyncKey());
	setTurnedOffHere(await loadTurnedOffHere());
	await recordAccountKeyId(await fetchAccountKeyId(sessionToken));
}
