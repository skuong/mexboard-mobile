import { useFileTransferStore } from '../file-transfer-store';
import type { FileToSend } from './file-to-send';
import { completeTransfer, type FileTransferClient } from './file-transfer-api';
import type { ManifestFile } from './file-transfer-protocol';
import { sealAndUploadFile } from './seal-and-upload-file';

/** A transfer the server knows about, whose files still have to be uploaded. */
export type SealedUpload = {
	transferId: string;
	files: FileToSend[];
	/** Each file as the sealed manifest describes it. */
	manifestFiles: ManifestFile[];
	fileKeys: Uint8Array[];
};

/** Uploads the files from the app itself, where the phone can't do it in the background. */
export async function uploadInApp(
	client: FileTransferClient,
	{ transferId, files, manifestFiles, fileKeys }: SealedUpload,
	signal: AbortSignal,
) {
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
