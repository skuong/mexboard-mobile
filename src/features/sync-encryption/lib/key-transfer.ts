import { xchacha20poly1305 } from '@noble/ciphers/chacha.js';
import { hkdf } from '@noble/hashes/hkdf.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { ml_kem768_x25519 as xWing } from '@noble/post-quantum/hybrid.js';
import { decodeBase64Url, encodeBase64Url } from './base64url';
import { randomBytes } from './random-bytes';
import { SyncEncryptionError } from './sync-encryption-error';
import { SYNC_KEY_LENGTH, type SyncKey } from './sync-key';

/**
 * Hands the sync key to a new device with X-Wing, a post-quantum key exchange
 * (ML-KEM-768 + X25519). Must match the desktop app's key_transfer.rs.
 */
const LABEL = new TextEncoder().encode('mexboard/v1/key-transfer');
const CIPHERTEXT_LENGTH = 1120;
const NONCE_LENGTH = 24;

/** The private half a new device keeps while it waits for approval. */
export type KeyRequestSecret = { seed: Uint8Array; publicKey: string };

/** Pass a seed only in tests. */
export function createKeyRequestSecret(seed: Uint8Array = randomBytes(32)): KeyRequestSecret {
	const { publicKey } = xWing.keygen(seed);
	return { seed, publicKey: encodeBase64Url(publicKey) };
}

/**
 * Seals the sync key to a new device's public key, as `v1.<base64url>`. Pass
 * randomness and a nonce only in tests: they must never be reused.
 */
export function sealKeyFor(
	publicKey: string,
	key: SyncKey,
	randomness: Uint8Array = randomBytes(64),
	nonce: Uint8Array = randomBytes(NONCE_LENGTH),
): string {
	const publicKeyBytes = decodeBase64Url(publicKey);
	if (!publicKeyBytes) throw new SyncEncryptionError('malformed');
	const { cipherText, sharedSecret } = xWing.encapsulate(publicKeyBytes, randomness);
	const sealed = transferCipher(sharedSecret, nonce).encrypt(key);
	return `v1.${encodeBase64Url(new Uint8Array([...cipherText, ...nonce, ...sealed]))}`;
}

/** Opens the sealed key an approving device sent. */
export function openSealedKey(secret: KeyRequestSecret, sealedKey: string): SyncKey {
	const body = sealedKey.startsWith('v1.') ? decodeBase64Url(sealedKey.slice(3)) : null;
	if (!body || body.length <= CIPHERTEXT_LENGTH + NONCE_LENGTH) {
		throw new SyncEncryptionError('malformed');
	}
	const cipherText = body.subarray(0, CIPHERTEXT_LENGTH);
	const nonce = body.subarray(CIPHERTEXT_LENGTH, CIPHERTEXT_LENGTH + NONCE_LENGTH);
	const sharedSecret = xWing.decapsulate(cipherText, secret.seed);
	try {
		const key = transferCipher(sharedSecret, nonce).decrypt(
			body.subarray(CIPHERTEXT_LENGTH + NONCE_LENGTH),
		);
		if (key.length !== SYNC_KEY_LENGTH) throw new Error('wrong length');
		return key;
	} catch {
		throw new SyncEncryptionError('cannot-open');
	}
}

function transferCipher(sharedSecret: Uint8Array, nonce: Uint8Array) {
	const key = hkdf(sha256, sharedSecret, undefined, LABEL, 32);
	return xchacha20poly1305(key, nonce, LABEL);
}
