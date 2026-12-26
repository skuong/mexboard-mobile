import { useSyncEncryptionStore } from '../sync-encryption-store';
import { recordAccountKeyId } from './record-account-key-id';
import { resealSharingKey } from './reseal-sharing-key';
import { fail, request } from './sync-encryption-request';
import { generateSyncKey, getKeyId } from './sync-key';
import { saveSyncKey, saveTurnedOffHere } from './sync-key-storage';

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
	await recordAccountKeyId(getKeyId(key));
	const store = useSyncEncryptionStore.getState();
	const oldKey = store.localKey;
	store.setUnconfirmedKey(null);
	store.setLocalKey(key);
	if (!oldKey) return;
	await resealSharingKey(sessionToken, { oldKey, newKey: key }).catch((error) =>
		console.warn('Could not keep the sharing key after a key reset', error),
	);
}

/**
 * Turns encryption off for the account, or, when another device already did,
 * agrees to it on this phone. Only after this does this phone send plain text.
 * The key stays in secure storage, and the choice is kept there too, so the
 * next start doesn't turn encryption back on.
 */
export async function turnOffSyncEncryption(sessionToken: string): Promise<void> {
	const { status } = await request(sessionToken, 'DELETE', '');
	if (status !== 200 && status !== 204) fail('turn off encryption', status);
	await saveTurnedOffHere(true);
	const store = useSyncEncryptionStore.getState();
	store.setTurnedOffHere(true);
	store.setAccount({ state: 'off' });
}
