import { useSyncEncryptionStore } from '../sync-encryption-store';
import { fail, request } from './sync-encryption-request';
import { generateSyncKey, getKeyId } from './sync-key';
import { saveSyncKey } from './sync-key-storage';

/**
 * Starts over with a new key, for when no device with the old one is left,
 * or one was lost. Every other device then needs approval again. Also turns
 * encryption back on after it was turned off.
 */
export async function resetSyncKey(sessionToken: string): Promise<void> {
	const key = generateSyncKey();
	// Saved first, so a key the server accepted is never lost.
	await saveSyncKey(key);
	const { status } = await request(sessionToken, 'PUT', '', { keyId: getKeyId(key) });
	if (status !== 200) fail('reset the key', status);
	const store = useSyncEncryptionStore.getState();
	store.setLocalKey(key);
	store.setAccount({ state: 'on', keyId: getKeyId(key) });
}

/** Turns encryption off. The key stays in secure storage, so the next start doesn't turn it back on. */
export async function turnOffSyncEncryption(sessionToken: string): Promise<void> {
	const { status } = await request(sessionToken, 'DELETE', '');
	if (status !== 200 && status !== 204) fail('turn off encryption', status);
	useSyncEncryptionStore.getState().setAccount({ state: 'off' });
}
