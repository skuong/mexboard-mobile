import { describe, expect, it } from 'vitest';
import {
	countChunks,
	FILE_CHUNK_SIZE,
	largestSealedSizeOf,
	sealedSizeOf,
} from '../lib/file-transfer-limits';
import { formatFileSize } from '../lib/format-file-size';

describe('file sizes', () => {
	it('counts chunks, with one for an empty file', () => {
		expect(countChunks(0)).toBe(1);
		expect(countChunks(FILE_CHUNK_SIZE)).toBe(1);
		expect(countChunks(FILE_CHUNK_SIZE + 1)).toBe(2);
	});

	it('adds 40 bytes a chunk once sealed', () => {
		expect(sealedSizeOf(0)).toBe(40);
		expect(sealedSizeOf(FILE_CHUNK_SIZE + 1)).toBe(FILE_CHUNK_SIZE + 1 + 80);
	});

	it('lets a compressed file take a byte more a chunk at most', () => {
		expect(largestSealedSizeOf(FILE_CHUNK_SIZE + 1, undefined)).toBe(
			sealedSizeOf(FILE_CHUNK_SIZE + 1),
		);
		expect(largestSealedSizeOf(FILE_CHUNK_SIZE + 1, 'zstd')).toBe(
			sealedSizeOf(FILE_CHUNK_SIZE + 1) + 2,
		);
	});

	it('formats sizes the way phones show them', () => {
		expect(formatFileSize(512)).toBe('512 B');
		expect(formatFileSize(840_000)).toBe('840 KB');
		expect(formatFileSize(3_200_000)).toBe('3.2 MB');
		expect(formatFileSize(182_000_000)).toBe('182 MB');
		expect(formatFileSize(1_000_000)).toBe('1 MB');
	});
});
