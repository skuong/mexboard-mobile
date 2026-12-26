import { useFileTransferStore } from '../file-transfer-store';
import type { FileToSend } from './file-to-send';
import {
	completeTransfer,
	type FileTransferClient,
	type SealedTransfer,
} from './file-transfer-api';
import type { ManifestFile } from './file-transfer-protocol';
import { sealAndUploadFile } from './seal-and-upload-file';

export type SealedUpload = {
	transfer: SealedTransfer;
	files: FileToSend[];
	/** Each file as the sealed manifest describes it. */
	manifestFiles: ManifestFile[];
	fileKeys: Uint8Array[];
};

export async function uploadInApp(
	client: FileTransferClient,
	{ transfer, files, manifestFiles, fileKeys }: SealedUpload,
	signal: AbortSignal,
) {
	const transferId = transfer.id;
	let sentBytes = 0;
	const onChunkSent = (plaintextBytes: number) => {
		sentBytes += plaintextBytes;
		useFileTransferStore.getState().updateOutgoing(transferId, { sentBytes });
	};

	for (const [fileIndex, file] of files.entries()) {
		await sealAndUploadFile({
			client,
			transferId,
			fileIndex,
			file,
			fileKey: fileKeys[fileIndex],
			encoding: manifestFiles[fileIndex].encoding,
			signal,
			onChunkSent,
		});
	}
	await completeTransfer(client, transferId);
}
