import type { FileEncoding } from './chunk-compression';

/**
 * Limits on sending files. They mirror the server's
 * apps/hono/features/file-transfers/lib/file-transfer-limits.ts in skuong/mexboard.com.
 */

/** How much of a file goes in one sealed chunk, before sealing. */
export const FILE_CHUNK_SIZE = 4 * 1024 * 1024;

/** Each sealed chunk adds a 24-byte nonce and a 16-byte tag. */
export const SEALED_CHUNK_OVERHEAD = 24 + 16;

/** The largest file that can be sent: 250 MB. */
export const MAX_FILE_SIZE = 250 * 1000 * 1000;

export const MAX_FILES_PER_TRANSFER = 20;

/** Files this size or smaller are downloaded as soon as they are offered. */
export const AUTO_DOWNLOAD_MAX_SIZE = 25 * 1000 * 1000;

/** How many chunks a file of this size is sealed in. An empty file still has one. */
export function countChunks(size: number): number {
	return Math.max(1, Math.ceil(size / FILE_CHUNK_SIZE));
}

/** The total size of a file's sealed chunks when it is sent as it is. */
export function sealedSizeOf(size: number): number {
	return size + countChunks(size) * SEALED_CHUNK_OVERHEAD;
}

/** A compressed file's chunks each start with a byte saying how the chunk is encoded. */
export const CHUNK_ENCODING_LENGTH = 1;

/**
 * The most a file's sealed chunks can add up to. A compressed file's chunk
 * that doesn't shrink is sent as it is, plus its encoding byte.
 */
export function largestSealedSizeOf(size: number, encoding: FileEncoding | undefined): number {
	const encodingBytes = encoding ? countChunks(size) * CHUNK_ENCODING_LENGTH : 0;
	return sealedSizeOf(size) + encodingBytes;
}
