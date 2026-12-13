import * as Device from 'expo-device';
import { useSyncEncryptionStore } from '../sync-encryption-store';
import { createKeyRequestSecret, openSealedKey } from './key-transfer';
import { getPairingCode } from './pairing-code';
import { createKeyRequest, fetchAccountKeyId, takeKeyRequestAnswer } from './sync-encryption-api';
import { getKeyId } from './sync-key';
import { saveSyncKey } from './sync-key-storage';

export type KeyRequestOutcome = 'waiting' | 'approved' | 'denied' | 'ended';

/**
 * Asks the user's other devices for the sync key, with a fresh one-time key
 * pair. Returns the 6-digit code to show while waiting.
 */
export async function askForSyncKey(
	sessionToken: string,
): Promise<{ pairingCode: string; expiresAt: number }> {
	const secret = createKeyRequestSecret();
	const deviceName = Device.deviceName ?? Device.modelName ?? 'Phone';
	const request = await createKeyRequest(sessionToken, deviceName, secret.publicKey);
	const pairingCode = getPairingCode(secret.publicKey);
	useSyncEncryptionStore.getState().setPendingRequest({ id: request.id, secret, pairingCode });
	return { pairingCode, expiresAt: request.expiresAt };
}

/**
 * Checks whether the request was answered. On approval the key is opened,
 * checked against the account's key id and saved in secure storage.
 */
export async function checkSyncKeyRequest(sessionToken: string): Promise<KeyRequestOutcome> {
	const store = useSyncEncryptionStore.getState();
	const pending = store.pendingRequest;
	if (!pending) return 'ended';

	const answer = await takeKeyRequestAnswer(sessionToken, pending.id);
	if (answer?.status === 'pending') return 'waiting';
	store.setPendingRequest(null);
	if (!answer) return 'ended';
	if (answer.status === 'denied' || !answer.sealedKey) return 'denied';

	const key = openSealedKey(pending.secret, answer.sealedKey);
	const accountKeyId = await fetchAccountKeyId(sessionToken);
	if (accountKeyId !== getKeyId(key))
		throw new Error("The key sent doesn't match this account's key");
	await saveSyncKey(key);
	store.setLocalKey(key);
	store.setAccount({ state: 'on', keyId: accountKeyId });
	return 'approved';
}
