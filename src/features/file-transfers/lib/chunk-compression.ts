import { mexboardZstd } from 'mexboard-zstd';
import { SyncEncryptionError } from '@/features/sync-encryption/lib/sync-encryption-error';

/**
 * Compresses a file's chunks before they are sealed, since sealed bytes
 * don't shrink. Each compressed file's chunk starts with one byte that says
 * whether that chunk is compressed, so a chunk that doesn't shrink is sent
 * as it is. Must match the computer app's chunk_compression.rs.
 */

/** How a file's chunks are encoded, as the sealed manifest names it. */
export type FileEncoding = 'zstd';

const UNCOMPRESSED_CHUNK = 0;
const ZSTD_CHUNK = 1;

/** zstd's default: fast on phones and computers, and close to its best size. */
const ZSTD_LEVEL = 3;

/** Whether this build of the app has zstd. iOS and web builds don't. */
export function canUseCompression(): boolean {
	return mexboardZstd !== null;
}

function withFlag(flag: number, body: Uint8Array): Uint8Array {
	const encoded = new Uint8Array(1 + body.length);
	encoded[0] = flag;
	encoded.set(body, 1);
	return encoded;
}

/** The chunk as it is sealed: a byte saying how, then the bytes. */
export async function encodeChunk(
	plaintext: Uint8Array,
	tryCompressing: boolean,
): Promise<Uint8Array> {
	if (tryCompressing && mexboardZstd) {
		const compressed = await mexboardZstd.compress(plaintext, ZSTD_LEVEL);
		if (compressed.length < plaintext.length) return withFlag(ZSTD_CHUNK, compressed);
	}
	return withFlag(UNCOMPRESSED_CHUNK, plaintext);
}

/**
 * The chunk's original bytes. Throws unless they come to exactly
 * `expectedLength`, so a chunk can't unpack into more than it should.
 */
export async function decodeChunk(
	encoded: Uint8Array,
	expectedLength: number,
): Promise<Uint8Array> {
	const body = encoded.subarray(1);
	let plaintext: Uint8Array;
	if (encoded[0] === UNCOMPRESSED_CHUNK) {
		plaintext = body;
	} else if (encoded[0] === ZSTD_CHUNK && mexboardZstd) {
		plaintext = await mexboardZstd.decompress(body, expectedLength).catch(() => {
			throw new SyncEncryptionError('cannot-open');
		});
	} else {
		throw new SyncEncryptionError('cannot-open');
	}
	if (plaintext.length !== expectedLength) throw new SyncEncryptionError('cannot-open');
	return plaintext;
}
