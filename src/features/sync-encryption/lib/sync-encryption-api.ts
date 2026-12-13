import { fail, request } from './sync-encryption-request';

/**
 * Calls to the server's end-to-end encryption routes. The server only ever
 * sees key ids, public keys and sealed keys, never the sync key.
 */
export type KeyRequest = { id: string; deviceName: string; publicKey: string; expiresAt: number };
export type KeyRequestAnswer = {
	status: 'pending' | 'approved' | 'denied';
	sealedKey: string | null;
};

export async function fetchAccountKeyId(sessionToken: string): Promise<string | null> {
	const { status, body } = await request<{ keyId: string | null }>(sessionToken, 'GET', '');
	if (status !== 200 || !body) fail('read the encryption setting', status);
	return body.keyId;
}

/** Turns encryption on unless another device already did. Returns the account's key id. */
export async function turnOnEncryptionIfOff(sessionToken: string, keyId: string): Promise<string> {
	const { status, body } = await request<{ keyId: string }>(sessionToken, 'POST', '', { keyId });
	if ((status !== 200 && status !== 409) || !body) fail('turn on encryption', status);
	return body.keyId;
}

export async function createKeyRequest(
	sessionToken: string,
	deviceName: string,
	publicKey: string,
) {
	const { status, body } = await request<KeyRequest>(sessionToken, 'POST', '/key-requests', {
		deviceName,
		publicKey,
	});
	if (status !== 201 || !body) fail('ask for the key', status);
	return body;
}

export async function listKeyRequests(sessionToken: string): Promise<KeyRequest[]> {
	const { status, body } = await request<{ requests: KeyRequest[] }>(
		sessionToken,
		'GET',
		'/key-requests',
	);
	if (status !== 200 || !body) fail('list key requests', status);
	return body.requests;
}

export async function answerKeyRequest(sessionToken: string, id: string, sealedKey: string | null) {
	const path = sealedKey ? `/key-requests/${id}/approve` : `/key-requests/${id}/deny`;
	const { status } = await request(
		sessionToken,
		'POST',
		path,
		sealedKey ? { sealedKey } : undefined,
	);
	if (status !== 204) fail('answer the key request', status);
}

/** Null once the request expired or its answer was already taken. */
export async function takeKeyRequestAnswer(sessionToken: string, id: string) {
	const { status, body } = await request<KeyRequestAnswer>(
		sessionToken,
		'GET',
		`/key-requests/${id}/answer`,
	);
	if (status === 404) return null;
	if (status !== 200 || !body) fail('check the key request', status);
	return body;
}
