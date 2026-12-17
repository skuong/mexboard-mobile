import { useToastStore } from '@/features/toast/toast-store';
import { useSyncEncryptionStore } from '../sync-encryption-store';
import { refreshKeyRequestPrompts } from './answer-key-requests';
import { recordAccountKeyId } from './record-account-key-id';
import { fetchAccountKeyId, turnOnEncryptionIfOff } from './sync-encryption-api';
import { generateSyncKey, getKeyId } from './sync-key';
import { deleteSyncKey, loadSyncKey, loadTurnedOffHere, saveSyncKey } from './sync-key-storage';

/**
 * Run after signing in, before connecting to sync. Encryption is on by
 * default: on first use, with no key in secure storage, this phone makes a
 * random key and turns encryption on. If another device already did, the new
 * key is dropped and this phone needs approval instead. A phone that had a
 * key, or that the user turned encryption off on, never makes one.
 */
export async function prepareSyncEncryption(sessionToken: string): Promise<void> {
	const { setLocalKey, setTurnedOffHere } = useSyncEncryptionStore.getState();
	const storedKey = await loadSyncKey();
	// Set before asking the server, so syncing works even if that fails.
	setLocalKey(storedKey);
	const turnedOffHere = await loadTurnedOffHere();
	setTurnedOffHere(turnedOffHere);
	let accountKeyId = await fetchAccountKeyId(sessionToken);

	if (!storedKey && !turnedOffHere && !accountKeyId) {
		const newKey = generateSyncKey();
		// Saved first, so a key the server accepted is never lost.
		await saveSyncKey(newKey);
		accountKeyId = await turnOnEncryptionIfOff(sessionToken, getKeyId(newKey));
		if (accountKeyId === getKeyId(newKey)) {
			setLocalKey(newKey);
			useToastStore.getState().showToast({
				title: 'Your clips are end-to-end encrypted',
				message: 'Only your devices can read them. Add a computer by approving it here.',
			});
		} else {
			await deleteSyncKey();
		}
	}

	await recordAccountKeyId(accountKeyId);
	// Requests made while this phone was away arrive only through this list.
	if (accountKeyId) await refreshKeyRequestPrompts(sessionToken);
}
