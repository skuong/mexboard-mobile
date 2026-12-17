import { useSyncEncryptionStore } from '../sync-encryption-store';
import { createKeyRequestSecret, openSealedKey } from './key-transfer';
import { getPairingCode } from './pairing-code';
import { getPhoneModelName } from './phone-model-name';
import { recordAccountKeyId } from './record-account-key-id';
import { createKeyRequest, fetchAccountKeyId, takeKeyRequestAnswer } from './sync-encryption-api';
import { getKeyId } from './sync-key';

export type KeyRequestOutcome = 'waiting' | 'approved' | 'denied' | 'ended';

/** What this phone shows while it waits for another device to approve it. */
export type WaitingRequest = { pairingCode: string; expiresAt: number };

/**
 * Asks the user's other devices for the sync key, with a fresh one-time key
 * pair. Returns the 6-digit code to show while waiting.
 */
export async function askForSyncKey(sessionToken: string): Promise<WaitingRequest> {
	const secret = createKeyRequestSecret();
	const request = await createKeyRequest(sessionToken, getPhoneModelName(), secret.publicKey);
	const pairingCode = getPairingCode(secret.publicKey);
	useSyncEncryptionStore
		.getState()
		.setPendingRequest({ id: request.id, secret, pairingCode, expiresAt: request.expiresAt });
	return { pairingCode, expiresAt: request.expiresAt };
}

/**
 * The request this phone is still waiting on, if it hasn't expired, so
 * reopening the screen shows it again instead of asking a second time.
 */
export function currentSyncKeyRequest(): WaitingRequest | null {
	const pending = useSyncEncryptionStore.getState().pendingRequest;
	if (!pending || pending.expiresAt <= Date.now()) return null;
	return { pairingCode: pending.pairingCode, expiresAt: pending.expiresAt };
}

/** Clears the waiting request, unless a newer one has replaced it meanwhile. */
function endPendingRequest(id: string) {
	const store = useSyncEncryptionStore.getState();
	if (store.pendingRequest?.id === id) store.setPendingRequest(null);
}

/**
 * Checks whether the request was answered. On approval the key is opened and
 * checked against the account's key id, then held until the user confirms its
 * security code matches another device's: the server passed the key on, so
 * only that check shows it came from one of the user's devices.
 */
export async function checkSyncKeyRequest(sessionToken: string): Promise<KeyRequestOutcome> {
	const store = useSyncEncryptionStore.getState();
	const pending = store.pendingRequest;
	if (!pending) return 'ended';

	const answer = await takeKeyRequestAnswer(sessionToken, pending.id);
	if (answer?.status === 'pending') return 'waiting';
	endPendingRequest(pending.id);
	if (!answer) return 'ended';
	if (answer.status === 'denied' || !answer.sealedKey) return 'denied';

	const key = openSealedKey(pending.secret, answer.sealedKey);
	const accountKeyId = await fetchAccountKeyId(sessionToken);
	if (accountKeyId !== getKeyId(key))
		throw new Error("The key sent doesn't match this account's key");
	await recordAccountKeyId(accountKeyId);
	store.setUnconfirmedKey(key);
	return 'approved';
}
