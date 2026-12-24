import { randomUUID } from 'expo-crypto';
import { getUsableSyncKey } from '@/features/sync-encryption/sync-encryption-store';
import { useFileTransferStore } from '../file-transfer-store';
import { useFilesToSendStore } from '../files-to-send-store';
import { removeSendCopies } from './copy-to-send-cache';
import { describeSendError } from './describe-send-error';
import { sealManifest } from './file-manifest';
import type { FileToSend } from './file-to-send';
import {
	cancelTransfer,
	completeTransfer,
	createTransfer,
	type FileTransferClient,
} from './file-transfer-api';
import { FileTransferError } from './file-transfer-error';
import { countChunks, largestSealedSizeOf } from './file-transfer-limits';
import type { ManifestFile } from './file-transfer-protocol';
import { endRunningTransfer, startRunningTransfer } from './running-transfers';
import { describeForManifest, sealAndUploadFile } from './seal-and-upload-file';

/**
 * Seals the files on this phone and sends them to the chosen devices. Progress
 * shows in the file transfer store; returns the transfer's id once it starts.
 * `canCompress` says whether every one of those devices can open compressed files.
 */
export async function sendFiles(
	client: FileTransferClient,
	files: FileToSend[],
	toDeviceIds: string[],
	canCompress: boolean,
): Promise<string> {
	const syncKey = getUsableSyncKey();
	if (!syncKey) throw new FileTransferError('encryption-required', 0);

	const id = randomUUID();
	const { manifestFiles, fileKeys } = describeForManifest(files, canCompress);
	await createTransfer(client, {
		id,
		sealedManifest: sealManifest(syncKey, { v: 1, files: manifestFiles }),
		files: manifestFiles.map((file) => ({
			sealedSize: largestSealedSizeOf(file.size, file.encoding),
			chunkCount: countChunks(file.size),
		})),
		toDeviceIds,
	});

	const store = useFileTransferStore.getState();
	store.putOutgoing({
		id,
		fileNames: files.map((file) => file.name),
		totalBytes: files.reduce((total, file) => total + file.size, 0),
		sentBytes: 0,
		toDeviceIds,
		status: 'uploading',
		deliveries: {},
	});
	uploadAll(client, id, files, manifestFiles, fileKeys);
	return id;
}

/**
 * The Send sheet keeps its files' copies for another try, and removes them
 * when it closes. If it closed while they uploaded, the upload removes them.
 */
function removeCopiesTheSheetLetGo(files: FileToSend[]) {
	const listed = useFilesToSendStore.getState().files;
	removeSendCopies(files.filter((file) => !listed.some(({ uri }) => uri === file.uri)));
}

async function uploadAll(
	client: FileTransferClient,
	id: string,
	files: FileToSend[],
	manifestFiles: ManifestFile[],
	fileKeys: Uint8Array[],
) {
	const signal = startRunningTransfer(id);
	const { updateOutgoing } = useFileTransferStore.getState();
	let sentBytes = 0;
	try {
		for (const [fileIndex, file] of files.entries()) {
			await sealAndUploadFile({
				client,
				transferId: id,
				fileIndex,
				file,
				fileKey: fileKeys[fileIndex],
				encoding: manifestFiles[fileIndex].encoding,
				signal,
				onChunkSent: (bytes) => {
					sentBytes += bytes;
					updateOutgoing(id, { sentBytes });
				},
			});
		}
		await completeTransfer(client, id);
		updateOutgoing(id, { status: 'sent' });
	} catch (error) {
		if (signal.aborted) {
			updateOutgoing(id, { status: 'cancelled' });
		} else {
			console.warn('Sending files failed', error);
			updateOutgoing(id, { status: 'failed', failureMessage: describeSendError(error) });
		}
		cancelTransfer(client, id).catch(() => undefined);
	} finally {
		endRunningTransfer(id);
		removeCopiesTheSheetLetGo(files);
	}
}
