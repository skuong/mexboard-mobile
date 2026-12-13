import { xchacha20poly1305 } from '@noble/ciphers/chacha.js';
import { decodeBase64Url, encodeBase64Url } from './base64url';
import { randomBytes } from './random-bytes';
import { SyncEncryptionError } from './sync-encryption-error';
import { getClipCipherKey, getKeyId, type SyncKey } from './sync-key';

/** The longest clip text that can be sealed, in UTF-8 bytes. */
export const MAX_CLIP_BYTES = 640 * 1024;
const NONCE_LENGTH = 24;
const TAG_LENGTH = 16;
const encoder = new TextEncoder();
const decoder = new TextDecoder('utf-8', { fatal: true });

function associatedData(keyId: string): Uint8Array {
	return encoder.encode(`mexboard/v1/clip.${keyId}`);
}

/**
 * Seals clip text as `v1.<key id>.<nonce + ciphertext + tag>`. Pass a nonce
 * only in tests: a nonce must never be reused.
 */
export function sealClip(
	key: SyncKey,
	text: string,
	nonce: Uint8Array = randomBytes(NONCE_LENGTH),
): string {
	const plaintext = encoder.encode(text);
	if (plaintext.length > MAX_CLIP_BYTES) throw new SyncEncryptionError('clip-too-long');

	const keyId = getKeyId(key);
	const cipher = xchacha20poly1305(getClipCipherKey(key), nonce, associatedData(keyId));
	const ciphertext = cipher.encrypt(plaintext);
	const body = new Uint8Array([...nonce, ...ciphertext]);
	return `v1.${keyId}.${encodeBase64Url(body)}`;
}

/** Opens a sealed clip. Throws if it names another key, or was changed. */
export function openClip(key: SyncKey, sealed: string): string {
	const [version, keyId, encodedBody, extra] = sealed.split('.');
	if (version !== 'v1' || !keyId || !encodedBody || extra !== undefined) {
		throw new SyncEncryptionError('malformed');
	}
	if (keyId !== getKeyId(key)) throw new SyncEncryptionError('wrong-key');

	const body = decodeBase64Url(encodedBody);
	if (!body || body.length < NONCE_LENGTH + TAG_LENGTH) {
		throw new SyncEncryptionError('malformed');
	}
	const nonce = body.subarray(0, NONCE_LENGTH);
	const cipher = xchacha20poly1305(getClipCipherKey(key), nonce, associatedData(keyId));
	try {
		return decoder.decode(cipher.decrypt(body.subarray(NONCE_LENGTH)));
	} catch {
		throw new SyncEncryptionError('cannot-open');
	}
}
