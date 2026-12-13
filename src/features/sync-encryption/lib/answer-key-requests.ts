import { useKeyRequestPromptStore } from '../key-request-prompt-store';
import { getUsableSyncKey } from '../sync-encryption-store';
import { sealKeyFor } from './key-transfer';
import { getPairingCode } from './pairing-code';
import { answerKeyRequest, type KeyRequest, listKeyRequests } from './sync-encryption-api';

/** A new device asking for the key, as this phone shows it for approval. */
export type KeyRequestPrompt = {
	id: string;
	deviceName: string;
	pairingCode: string;
	expiresAt: number;
};

export function toKeyRequestPrompt(request: KeyRequest): KeyRequestPrompt {
	const { id, deviceName, expiresAt } = request;
	return { id, deviceName, expiresAt, pairingCode: getPairingCode(request.publicKey) };
}

/** Replaces the waiting prompts with the server's list, when this phone has the key to share. */
export async function refreshKeyRequestPrompts(sessionToken: string): Promise<void> {
	if (!getUsableSyncKey()) return;
	const prompts = (await listKeyRequests(sessionToken)).map(toKeyRequestPrompt);
	useKeyRequestPromptStore.getState().replacePrompts(prompts);
}

/**
 * Seals this phone's key to the requesting device's public key. The request
 * is fetched again, and its code must still be the one the user compared, so
 * the server can't swap the public key between showing and approving.
 */
export async function approveKeyRequest(
	sessionToken: string,
	requestId: string,
	pairingCodeShown: string,
) {
	const key = getUsableSyncKey();
	if (!key) throw new Error("This phone doesn't have the key");
	const request = (await listKeyRequests(sessionToken)).find(
		(candidate) => candidate.id === requestId,
	);
	if (!request) throw new Error('That request has expired or was already answered');
	if (getPairingCode(request.publicKey) !== pairingCodeShown) {
		throw new Error("The request changed after you saw its code, so it wasn't approved");
	}
	await answerKeyRequest(sessionToken, requestId, sealKeyFor(request.publicKey, key));
}

export async function denyKeyRequest(sessionToken: string, requestId: string) {
	await answerKeyRequest(sessionToken, requestId, null);
}
