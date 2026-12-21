import { constants, zstdCompressSync, zstdDecompressSync } from 'node:zlib';

/** Stands in for the native zstd module in unit tests, which run in Node. */
export const mexboardZstd = {
	async compress(data: Uint8Array, level: number): Promise<Uint8Array> {
		return new Uint8Array(
			zstdCompressSync(data, { params: { [constants.ZSTD_c_compressionLevel]: level } }),
		);
	},
	async decompress(data: Uint8Array, maxLength: number): Promise<Uint8Array> {
		return new Uint8Array(zstdDecompressSync(data, { maxOutputLength: Math.max(1, maxLength) }));
	},
};
