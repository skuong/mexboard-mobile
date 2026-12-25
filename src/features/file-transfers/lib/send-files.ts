import { randomUUID } from 'expo-crypto';
import { getUsableSyncKey } from '@/features/sync-encryption/sync-encryption-store';
import { useFileTransferStore } from '../file-transfer-store';
import { describeSendError } from './describe-send-error';
import { endOutgoingTransfer } from './end-outgoing-transfer';
import { sealManifest } from './file-manifest';
import type { FileToSend } from './file-to-send';
import { cancelTransfer, createTransfer, type FileTransferClient } from './file-transfer-api';
import { FileTransferError } from './file-transfer-error';
import { countChunks, largestSealedSizeOf } from './file-transfer-limits';
import { fileUploadModule } from './file-upload-module';
import { endRunningTransfer, startRunningTransfer } from './running-transfers';
import { describeForManifest } from './seal-and-upload-file';
import { type SealedUpload, uploadInApp } from './upload-in-app';
import { uploadInBackground } from './upload-in-background';

type FilesForDevices = {
	files: FileToSend[];
	toDeviceIds: string[];
	/** Who those devices are, as in "all your devices". */
	target: string;
	/** Whether every one of those devices can open compressed files. */
	canCompress: boolean;
};

/**
 * Seals the files on this phone and sends them to the chosen devices. Returns
 * the transfer's id at once; how it goes shows in the file transfer store.
 */
export function sendFiles(client: FileTransferClient, request: FilesForDevices): string {
	const { files, toDeviceIds, target } = request;
	const id = randomUUID();
	useFileTransferStore.getState().putOutgoing({
		id,
		files,
		totalBytes: files.reduce((total, file) => total + file.size, 0),
		sentBytes: 0,
		toDeviceIds,
		target,
		status: 'uploading',
		deliveries: {},
	});
	createAndUpload(client, id, request);
	return id;
}

/** Tells the server about the transfer, with the files' names and keys sealed. */
async function createUpload(
	client: FileTransferClient,
	id: string,
	{ files, toDeviceIds, canCompress }: FilesForDevices,
): Promise<SealedUpload> {
	const syncKey = getUsableSyncKey();
	if (!syncKey) throw new FileTransferError('encryption-required', 0);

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
	return { transferId: id, files, manifestFiles, fileKeys };
}

async function createAndUpload(client: FileTransferClient, id: string, request: FilesForDevices) {
	const signal = startRunningTransfer(id);
	try {
		const upload = await createUpload(client, id, request);
		signal.throwIfAborted();
		if (fileUploadModule) {
			uploadInBackground(client, upload, request.target);
			return;
		}
		await uploadInApp(client, upload, signal);
		endOutgoingTransfer(id, { status: 'sent' });
	} catch (error) {
		if (signal.aborted) {
			endOutgoingTransfer(id, { status: 'cancelled' });
		} else {
			console.warn('Sending files failed', error);
			endOutgoingTransfer(id, { status: 'failed', failureMessage: describeSendError(error) });
		}
		cancelTransfer(client, id).catch(() => undefined);
	} finally {
		endRunningTransfer(id);
	}
}
