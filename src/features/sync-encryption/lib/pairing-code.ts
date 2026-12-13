import { sha256 } from '@noble/hashes/sha2.js';
import { decodeBase64Url } from './base64url';
import { SyncEncryptionError } from './sync-encryption-error';

const LABEL = new TextEncoder().encode('mexboard/v1/pairing-code');

/**
 * The 6-digit code both devices show while a new device waits for approval.
 * It's made from the new device's public key, so matching codes mean the
 * server didn't swap in a key of its own.
 */
export function getPairingCode(publicKey: string): string {
	const publicKeyBytes = decodeBase64Url(publicKey);
	if (!publicKeyBytes) throw new SyncEncryptionError('malformed');
	const digest = sha256(new Uint8Array([...LABEL, ...publicKeyBytes]));
	const number = new DataView(digest.buffer, digest.byteOffset).getUint32(0);
	return String(number % 1_000_000).padStart(6, '0');
}
