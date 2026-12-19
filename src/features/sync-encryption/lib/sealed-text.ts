import { xchacha20poly1305 } from '@noble/ciphers/chacha.js';
import { decodeBase64Url, encodeBase64Url } from './base64url';
import { randomBytes } from './random-bytes';
import { SyncEncryptionError } from './sync-encryption-error';
import { getClipCipherKey, getKeyId, type SyncKey } from './sync-key';

const NONCE_LENGTH = 24;
const TAG_LENGTH = 16;
const encoder = new TextEncoder();
const decoder = new TextDecoder('utf-8', { fatal: true });

/**
 * Each kind of sealed text names its purpose here, so one kind can't be
 * passed off as another, such as a relay message as a clip.
 */
function associatedData(purpose: string, keyId: string): Uint8Array {
	return encoder.encode(`mexboard/v1/${purpose}.${keyId}`);
}

/**
 * Seals text for one purpose, such as "clip" or "relay", as
 * `v1.<key id>.<nonce + ciphertext + tag>`. Pass a nonce only in tests: a
 * nonce must never be reused. Matches the desktop app's sealed_text.rs.
 */
export function sealText(
	key: SyncKey,
	purpose: string,
	text: string,
	nonce: Uint8Array = randomBytes(NONCE_LENGTH),
): string {
	const keyId = getKeyId(key);
	const cipher = xchacha20poly1305(getClipCipherKey(key), nonce, associatedData(purpose, keyId));
	const ciphertext = cipher.encrypt(encoder.encode(text));
	return `v1.${keyId}.${encodeBase64Url(new Uint8Array([...nonce, ...ciphertext]))}`;
}

/** Opens text sealed for `purpose`. Throws if it names another key, another purpose, or was changed. */
export function openText(key: SyncKey, purpose: string, sealed: string): string {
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
	const cipher = xchacha20poly1305(getClipCipherKey(key), nonce, associatedData(purpose, keyId));
	try {
		return decoder.decode(cipher.decrypt(body.subarray(NONCE_LENGTH)));
	} catch {
		throw new SyncEncryptionError('cannot-open');
	}
}
