import { randomBytes } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { decodeChunk, encodeChunk } from '../lib/chunk-compression';
import { ChunkEncoder, chooseEncoding } from '../lib/compression-policy';
import vectors from './compressed-chunk-test-vectors.json';

const fromHex = (text: string) => new Uint8Array(Buffer.from(text, 'hex'));
const textChunk = () =>
	new TextEncoder().encode('Mexboard sends this note compressed. '.repeat(4000));
const randomChunk = () => new Uint8Array(randomBytes(4096));

describe('compressed chunks', () => {
	it('opens chunks compressed by another zstd, as the desktop app checks too', async () => {
		for (const vector of vectors.chunks) {
			const plaintext = fromHex(vector.plaintext);
			expect(await decodeChunk(fromHex(vector.encoded), plaintext.length)).toEqual(plaintext);
		}
	});

	it('compresses what shrinks and opens it', async () => {
		const plaintext = textChunk();
		const encoded = await encodeChunk(plaintext, true);
		expect(encoded[0]).toBe(1);
		expect(encoded.length).toBeLessThan(plaintext.length / 10);
		expect(await decodeChunk(encoded, plaintext.length)).toEqual(plaintext);
	});

	it('sends what does not shrink as it is', async () => {
		const plaintext = randomChunk();
		const encoded = await encodeChunk(plaintext, true);
		expect(encoded[0]).toBe(0);
		expect(encoded.subarray(1)).toEqual(plaintext);
	});

	it('refuses a chunk that unpacks to another length or names no encoding', async () => {
		const plaintext = textChunk();
		const encoded = await encodeChunk(plaintext, true);
		await expect(decodeChunk(encoded, plaintext.length - 1)).rejects.toThrow();
		await expect(decodeChunk(encoded, plaintext.length + 1)).rejects.toThrow();
		await expect(decodeChunk(new Uint8Array([9, 1]), 1)).rejects.toThrow();
		await expect(decodeChunk(new Uint8Array([]), 0)).rejects.toThrow();
	});
});

describe('which files are compressed', () => {
	it('skips small and already compressed files', () => {
		const big = 1024 * 1024;
		expect(chooseEncoding('log.txt', big)).toBe('zstd');
		expect(chooseEncoding('notes', big)).toBe('zstd');
		expect(chooseEncoding('log.txt', 1000)).toBeUndefined();
		expect(chooseEncoding('Trip.JPG', big)).toBeUndefined();
		expect(chooseEncoding('backup.zip', big)).toBeUndefined();
	});

	it('stops compressing a file whose first chunk does not shrink', async () => {
		const encoder = new ChunkEncoder('zstd');
		await encoder.encode(randomChunk());
		expect((await encoder.encode(textChunk()))[0]).toBe(0);
	});

	it('leaves a file sent as it is alone', async () => {
		const plaintext = textChunk();
		expect(await new ChunkEncoder(undefined).encode(plaintext)).toBe(plaintext);
	});
});
