import { File } from 'expo-file-system';
import { encodeBase64Url } from '@/features/sync-encryption/lib/base64url';
import type { FileEncoding } from './chunk-compression';
import { ChunkEncoder, chooseEncoding } from './compression-policy';
import { generateFileKey, sealChunk } from './file-chunk-cipher';
import type { FileToSend } from './file-to-send';
import { type FileTransferClient, uploadChunk } from './file-transfer-api';
import { countChunks, FILE_CHUNK_SIZE } from './file-transfer-limits';
import type { ManifestFile } from './file-transfer-protocol';

/**
 * Gives each file its own key and describes it for the sealed manifest.
 * `canCompress` says whether every device it goes to can open compressed files.
 */
export function describeForManifest(
	files: FileToSend[],
	canCompress: boolean,
): {
	manifestFiles: ManifestFile[];
	fileKeys: Uint8Array[];
} {
	const fileKeys = files.map(() => generateFileKey());
	const manifestFiles = files.map((file, index) => ({
		name: file.name,
		size: file.size,
		mimeType: file.mimeType,
		key: encodeBase64Url(fileKeys[index]),
		encoding: canCompress ? chooseEncoding(file.name, file.size) : undefined,
	}));
	return { manifestFiles, fileKeys };
}

type UploadFile = {
	client: FileTransferClient;
	transferId: string;
	fileIndex: number;
	file: FileToSend;
	fileKey: Uint8Array;
	encoding: FileEncoding | undefined;
	onChunkSent: (plaintextBytes: number) => void;
	signal: AbortSignal;
};

/** Reads one file a chunk at a time, seals each chunk and uploads it. */
export async function sealAndUploadFile(upload: UploadFile) {
	const { client, transferId, fileIndex, file, fileKey, encoding, onChunkSent, signal } = upload;
	const chunkCount = countChunks(file.size);
	const encoder = new ChunkEncoder(encoding);
	const handle = new File(file.uri).open();
	try {
		for (let chunkIndex = 0; chunkIndex < chunkCount; chunkIndex++) {
			signal.throwIfAborted();
			const plaintext = await handle.readBytes(FILE_CHUNK_SIZE);
			const isLastChunk = chunkIndex === chunkCount - 1;
			const sealed = sealChunk(
				fileKey,
				{ transferId, fileIndex, chunkIndex, isLastChunk },
				await encoder.encode(plaintext),
			);
			await uploadChunk(client, transferId, { fileIndex, chunkIndex }, sealed, signal);
			onChunkSent(plaintext.length);
		}
	} finally {
		handle.close();
	}
}
