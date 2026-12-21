import type { File } from 'expo-file-system';
import { decodeBase64Url } from '@/features/sync-encryption/lib/base64url';
import { SyncEncryptionError } from '@/features/sync-encryption/lib/sync-encryption-error';
import { decodeChunk } from './chunk-compression';
import { FILE_KEY_LENGTH, openChunk } from './file-chunk-cipher';
import { downloadChunk, type FileTransferClient } from './file-transfer-api';
import { countChunks, FILE_CHUNK_SIZE } from './file-transfer-limits';
import type { ManifestFile } from './file-transfer-protocol';

type DownloadFile = {
	client: FileTransferClient;
	transferId: string;
	fileIndex: number;
	file: ManifestFile;
	/** Where to write the opened file. It is created here. */
	destination: File;
	onChunkReceived: (plaintextBytes: number) => void;
	signal: AbortSignal;
};

/** Downloads a file's sealed chunks, opens each one and writes the file. */
export async function downloadAndOpenFile(download: DownloadFile) {
	const { client, transferId, fileIndex, file, destination, onChunkReceived, signal } = download;
	const fileKey = decodeBase64Url(file.key);
	if (fileKey?.length !== FILE_KEY_LENGTH) throw new SyncEncryptionError('malformed');

	const chunkCount = countChunks(file.size);
	destination.create({ overwrite: true });
	const handle = destination.open();
	let writtenBytes = 0;
	try {
		for (let chunkIndex = 0; chunkIndex < chunkCount; chunkIndex++) {
			signal.throwIfAborted();
			const sealed = await downloadChunk(client, transferId, { fileIndex, chunkIndex }, signal);
			const isLastChunk = chunkIndex === chunkCount - 1;
			const opened = openChunk(fileKey, { transferId, fileIndex, chunkIndex, isLastChunk }, sealed);
			const expectedLength = Math.min(FILE_CHUNK_SIZE, file.size - chunkIndex * FILE_CHUNK_SIZE);
			const plaintext = file.encoding ? await decodeChunk(opened, expectedLength) : opened;
			await handle.writeBytes(plaintext);
			writtenBytes += plaintext.length;
			onChunkReceived(plaintext.length);
		}
	} finally {
		handle.close();
	}
	// The manifest's size is sealed too, so a mismatch means the file is damaged.
	if (writtenBytes !== file.size) throw new SyncEncryptionError('cannot-open');
}
