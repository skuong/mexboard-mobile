import { xchacha20poly1305 } from '@noble/ciphers/chacha.js';
import { decodeBase64Url, encodeBase64Url } from '@/features/sync-encryption/lib/base64url';
import { randomBytes } from '@/features/sync-encryption/lib/random-bytes';
import { SyncEncryptionError } from '@/features/sync-encryption/lib/sync-encryption-error';
import { getClipCipherKey, getKeyId, type SyncKey } from '@/features/sync-encryption/lib/sync-key';
import type { FileManifest, ManifestFile } from './file-transfer-protocol';

const NONCE_LENGTH = 24;
const encoder = new TextEncoder();
const decoder = new TextDecoder('utf-8', { fatal: true });

/** Differs from a clip's, so a manifest can't be passed off as a clip or the other way round. */
function associatedData(keyId: string): Uint8Array {
	return encoder.encode(`mexboard/v1/file-manifest.${keyId}`);
}

/** Seals the manifest as `v1.<key id>.<nonce + ciphertext + tag>`, like a clip. */
export function sealManifest(key: SyncKey, manifest: FileManifest): string {
	const keyId = getKeyId(key);
	const nonce = randomBytes(NONCE_LENGTH);
	const cipher = xchacha20poly1305(getClipCipherKey(key), nonce, associatedData(keyId));
	const ciphertext = cipher.encrypt(encoder.encode(JSON.stringify(manifest)));
	return `v1.${keyId}.${encodeBase64Url(new Uint8Array([...nonce, ...ciphertext]))}`;
}

function isManifestFile(value: unknown): value is ManifestFile {
	if (typeof value !== 'object' || value === null) return false;
	const file = value as Record<string, unknown>;
	return (
		typeof file.name === 'string' &&
		Number.isSafeInteger(file.size) &&
		(file.size as number) >= 0 &&
		typeof file.mimeType === 'string' &&
		typeof file.key === 'string' &&
		(file.encoding === undefined || file.encoding === 'zstd')
	);
}

/** Opens a sealed manifest. Throws if it names another key, was changed or isn't a manifest. */
export function openManifest(key: SyncKey, sealed: string): FileManifest {
	const [version, keyId, encodedBody, extra] = sealed.split('.');
	if (version !== 'v1' || !keyId || !encodedBody || extra !== undefined) {
		throw new SyncEncryptionError('malformed');
	}
	if (keyId !== getKeyId(key)) throw new SyncEncryptionError('wrong-key');

	const body = decodeBase64Url(encodedBody);
	if (!body || body.length <= NONCE_LENGTH) throw new SyncEncryptionError('malformed');
	const nonce = body.subarray(0, NONCE_LENGTH);
	const cipher = xchacha20poly1305(getClipCipherKey(key), nonce, associatedData(keyId));

	let manifest: { v?: unknown; files?: unknown };
	try {
		manifest = JSON.parse(decoder.decode(cipher.decrypt(body.subarray(NONCE_LENGTH))));
	} catch {
		throw new SyncEncryptionError('cannot-open');
	}
	if (manifest.v !== 1 || !Array.isArray(manifest.files) || !manifest.files.every(isManifestFile)) {
		throw new SyncEncryptionError('malformed');
	}
	return { v: 1, files: manifest.files };
}
