import { useSyncEncryptionStore } from '../sync-encryption-store';
import { saveTurnedOffHere } from './sync-key-storage';

/**
 * Records the account's key id as the server gave it, null meaning off.
 * Encryption being on again ends an earlier choice to turn it off here, so a
 * later "off" from the server needs the user's word on this phone again.
 */
export async function recordAccountKeyId(keyId: string | null): Promise<void> {
	const store = useSyncEncryptionStore.getState();
	if (!keyId) return store.setAccount({ state: 'off' });
	if (store.turnedOffHere) {
		await saveTurnedOffHere(false);
		store.setTurnedOffHere(false);
	}
	store.setAccount({ state: 'on', keyId });
}
