import { describe, expect, it } from 'vitest';
import { SyncEncryptionError } from '@/features/sync-encryption/lib/sync-encryption-error';
import {
	type ChunkPosition,
	generateFileKey,
	openChunk,
	sealChunk,
} from '../lib/file-chunk-cipher';
import vectors from './file-transfer-test-vectors.json';

const position: ChunkPosition = {
	transferId: 't-1',
	fileIndex: 0,
	chunkIndex: 0,
	isLastChunk: true,
};
const bytes = (text: string) => new TextEncoder().encode(text);
const hex = (data: Uint8Array) => Buffer.from(data).toString('hex');

function failureOf(action: () => unknown) {
	try {
		action();
	} catch (error) {
		if (error instanceof SyncEncryptionError) return error.failure;
	}
	return null;
}

describe('sealed file chunks', () => {
	const key = generateFileKey();

	it('opens what it sealed', () => {
		const sealed = sealChunk(key, position, bytes('hello'));
		expect(new TextDecoder().decode(openChunk(key, position, sealed))).toBe('hello');
		expect(sealed.length).toBe(5 + 40);
	});

	it('refuses a chunk moved to another place, file or transfer', () => {
		const sealed = sealChunk(key, position, bytes('hello'));
		for (const moved of [
			{ ...position, chunkIndex: 1 },
			{ ...position, fileIndex: 1 },
			{ ...position, transferId: 't-2' },
		]) {
			expect(failureOf(() => openChunk(key, moved, sealed))).toBe('cannot-open');
		}
	});

	it('refuses a file cut short: the last chunk is marked as last', () => {
		const sealed = sealChunk(key, { ...position, isLastChunk: false }, bytes('hello'));
		expect(failureOf(() => openChunk(key, position, sealed))).toBe('cannot-open');
	});

	it('refuses a changed chunk and one too short to be sealed', () => {
		const sealed = sealChunk(key, position, bytes('hello'));
		sealed[30] ^= 1;
		expect(failureOf(() => openChunk(key, position, sealed))).toBe('cannot-open');
		expect(failureOf(() => openChunk(key, position, new Uint8Array(10)))).toBe('malformed');
	});

	it('matches the vectors the desktop app checks too', () => {
		for (const vector of vectors.chunks) {
			const vectorKey = Buffer.from(vector.fileKey, 'hex');
			const vectorPosition = vector.position;
			const sealed = sealChunk(
				vectorKey,
				vectorPosition,
				Buffer.from(vector.plaintext, 'hex'),
				Buffer.from(vector.nonce, 'hex'),
			);
			expect(hex(sealed)).toBe(vector.sealed);
			expect(hex(openChunk(vectorKey, vectorPosition, sealed))).toBe(vector.plaintext);
		}
	});
});
