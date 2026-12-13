import { hkdf } from '@noble/hashes/hkdf.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { decodeBase64Url, encodeBase64Url } from './base64url';
import { randomBytes } from './random-bytes';
import { SyncEncryptionError } from './sync-encryption-error';

export const SYNC_KEY_LENGTH = 32;
const KEY_ID_LENGTH = 16;
const encoder = new TextEncoder();

/**
 * The 32-byte secret shared by all of a user's devices. Clips are sealed with
 * a key derived from it. Must match the desktop app's sync_key.rs.
 */
export type SyncKey = Uint8Array;

export function generateSyncKey(): SyncKey {
	return randomBytes(SYNC_KEY_LENGTH);
}

/** Reads the form kept in secure storage. */
export function syncKeyFromBase64Url(text: string): SyncKey {
	const bytes = decodeBase64Url(text);
	if (bytes?.length !== SYNC_KEY_LENGTH) throw new SyncEncryptionError('malformed');
	return bytes;
}

export function syncKeyToBase64Url(key: SyncKey): string {
	return encodeBase64Url(key);
}

/** A public fingerprint of the key: 16 derived bytes in base64url. */
export function getKeyId(key: SyncKey): string {
	return encodeBase64Url(derive(key, 'mexboard/v1/key-id', KEY_ID_LENGTH));
}

/** The XChaCha20-Poly1305 key that seals clips. */
export function getClipCipherKey(key: SyncKey): Uint8Array {
	return derive(key, 'mexboard/v1/clip-key', 32);
}

function derive(key: SyncKey, info: string, length: number): Uint8Array {
	return hkdf(sha256, key, undefined, encoder.encode(info), length);
}
