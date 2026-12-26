import { randomUUID } from 'expo-crypto';
import type { UserDevice } from '@/features/devices/devices-query';
import { getUsableSyncKey } from '@/features/sync-encryption/sync-encryption-store';
import { useFileTransferStore } from '../file-transfer-store';
import { askForDirectEndpoints } from './ask-for-direct-endpoints';
import { describeSendError } from './describe-send-error';
import { endOutgoingTransfer } from './end-outgoing-transfer';
import { sealManifest } from './file-manifest';
import type { FileToSend } from './file-to-send';
import { cancelTransfer, createTransfer, type FileTransferClient } from './file-transfer-api';
import { FileTransferError } from './file-transfer-error';
import { countChunks, largestSealedSizeOf } from './file-transfer-limits';
import { fileUploadModule } from './file-upload-module';
import { findComputersToAsk } from './find-computers-to-ask';
import { endRunningTransfer, startRunningTransfer } from './running-transfers';
import { describeForManifest } from './seal-and-upload-file';
import { type SealedUpload, uploadInApp } from './upload-in-app';
import { uploadInBackground } from './upload-in-background';

type FilesForDevices = {
	files: FileToSend[];
	recipients: UserDevice[];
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
	const { files, recipients, target } = request;
	const id = randomUUID();
	useFileTransferStore.getState().putOutgoing({
		id,
		files,
		totalBytes: files.reduce((total, file) => total + file.size, 0),
		sentBytes: 0,
		isDirect: false,
		toDeviceIds: recipients.map((device) => device.id),
		target,
		status: 'uploading',
		deliveries: {},
	});
	sealAndSend(client, id, request);
	return id;
}

function sealUpload(id: string, { files, canCompress }: FilesForDevices): SealedUpload {
	const syncKey = getUsableSyncKey();
	if (!syncKey) throw new FileTransferError('encryption-required', 0);

	const { manifestFiles, fileKeys } = describeForManifest(files, canCompress);
	const transfer = {
		id,
		sealedManifest: sealManifest(syncKey, { v: 1, files: manifestFiles }),
		files: manifestFiles.map((file) => ({
			sealedSize: largestSealedSizeOf(file.size, file.encoding),
			chunkCount: countChunks(file.size),
		})),
	};
	return { transfer, files, manifestFiles, fileKeys };
}

async function sealAndSend(client: FileTransferClient, id: string, request: FilesForDevices) {
	const { recipients, target } = request;
	const toDeviceIds = recipients.map((device) => device.id);
	const signal = startRunningTransfer(id);
	try {
		const upload = sealUpload(id, request);
		if (fileUploadModule) {
			const computerIds = await findComputersToAsk(recipients);
			const directEndpoints = await askForDirectEndpoints(
				client.deviceId,
				computerIds,
				upload.transfer,
			);
			signal.throwIfAborted();
			uploadInBackground(client, upload, { toDeviceIds, directEndpoints, target });
			return;
		}
		await createTransfer(client, { ...upload.transfer, toDeviceIds });
		signal.throwIfAborted();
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
