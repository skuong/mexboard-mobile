import { xchacha20poly1305 } from '@noble/ciphers/chacha.js';
import { randomBytes } from '@/features/sync-encryption/lib/random-bytes';
import { SyncEncryptionError } from '@/features/sync-encryption/lib/sync-encryption-error';

const NONCE_LENGTH = 24;
const TAG_LENGTH = 16;
export const FILE_KEY_LENGTH = 32;
const encoder = new TextEncoder();

/** Where a chunk sits, so a chunk can't be moved, reordered or cut off without it showing. */
export type ChunkPosition = {
	transferId: string;
	fileIndex: number;
	chunkIndex: number;
	isLastChunk: boolean;
};

function associatedData(position: ChunkPosition): Uint8Array {
	const { transferId, fileIndex, chunkIndex, isLastChunk } = position;
	return encoder.encode(
		`mexboard/v1/file-chunk/${transferId}/${fileIndex}/${chunkIndex}/${isLastChunk ? 1 : 0}`,
	);
}

export function generateFileKey(): Uint8Array {
	return randomBytes(FILE_KEY_LENGTH);
}

/** Seals one chunk as `nonce + ciphertext + tag`. */
export function sealChunk(
	fileKey: Uint8Array,
	position: ChunkPosition,
	plaintext: Uint8Array,
	nonce: Uint8Array = randomBytes(NONCE_LENGTH),
): Uint8Array<ArrayBuffer> {
	const ciphertext = xchacha20poly1305(fileKey, nonce, associatedData(position)).encrypt(plaintext);
	const sealed = new Uint8Array(NONCE_LENGTH + ciphertext.length);
	sealed.set(nonce);
	sealed.set(ciphertext, NONCE_LENGTH);
	return sealed;
}

/** Opens one chunk. Throws if it was changed or belongs somewhere else. */
export function openChunk(
	fileKey: Uint8Array,
	position: ChunkPosition,
	sealed: Uint8Array,
): Uint8Array {
	if (sealed.length < NONCE_LENGTH + TAG_LENGTH) throw new SyncEncryptionError('malformed');
	const nonce = sealed.subarray(0, NONCE_LENGTH);
	try {
		return xchacha20poly1305(fileKey, nonce, associatedData(position)).decrypt(
			sealed.subarray(NONCE_LENGTH),
		);
	} catch {
		throw new SyncEncryptionError('cannot-open');
	}
}
