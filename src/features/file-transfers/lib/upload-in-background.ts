import { requestPermissionsAsync } from 'expo-notifications';
import { getServerUrl } from '@/lib/server-url';
import { useFileTransferStore } from '../file-transfer-store';
import { describeSendError } from './describe-send-error';
import type { DirectEndpoint } from './direct-messages';
import { endOutgoingTransfer } from './end-outgoing-transfer';
import type { FileTransferClient } from './file-transfer-api';
import { FileTransferError } from './file-transfer-error';
import { type BackgroundUploadState, fileUploadModule } from './file-upload-module';
import { isUnderWay } from './outgoing-transfers';
import type { SealedUpload } from './upload-in-app';

type UploadRecipients = {
	toDeviceIds: string[];
	directEndpoints: DirectEndpoint[];
	target: string;
};

/**
 * Hands the files to the phone's own upload service, which keeps going when
 * the user leaves the app. The upload doesn't wait for the notification to be
 * allowed: without it, it only runs unseen.
 */
export function uploadInBackground(
	client: FileTransferClient,
	{ transfer, files, manifestFiles }: SealedUpload,
	{ toDeviceIds, directEndpoints, target }: UploadRecipients,
) {
	const directDeviceIds = directEndpoints.map((endpoint) => endpoint.deviceId);
	fileUploadModule?.start({
		transferId: transfer.id,
		serverUrl: getServerUrl(),
		sessionToken: client.sessionToken,
		deviceId: client.deviceId,
		target,
		sealedManifest: transfer.sealedManifest,
		serverDeviceIds: toDeviceIds.filter((id) => !directDeviceIds.includes(id)),
		directEndpoints,
		files: files.map(({ uri, size }, index) => ({
			uri,
			size,
			key: manifestFiles[index].key,
			isCompressed: manifestFiles[index].encoding === 'zstd',
			largestSealedSize: transfer.files[index].sealedSize,
		})),
	});
	requestPermissionsAsync().catch((error) => console.warn('Asking to notify failed', error));
}

/** Brings the app's transfers up to date with the uploads that are still under way in it. */
export function followBackgroundUploads(uploads: BackgroundUploadState[]) {
	for (const upload of uploads) {
		const { transferId, status, sentBytes, isDirect, directOutcomes, failure } = upload;
		const { outgoing, updateOutgoing } = useFileTransferStore.getState();
		const transfer = outgoing[transferId];
		if (!isUnderWay(transfer?.status)) continue;
		const deliveries = { ...transfer.deliveries, ...directOutcomes };
		updateOutgoing(transferId, { sentBytes, isDirect, deliveries });
		if (status === 'uploading' || status === 'waiting') {
			updateOutgoing(transferId, { status });
		} else if (status === 'failed') {
			const error = new FileTransferError(
				failure?.reason ?? 'phone-problem',
				failure?.httpStatus ?? 0,
			);
			endOutgoingTransfer(transferId, { status, failureMessage: describeSendError(error) });
		} else {
			endOutgoingTransfer(transferId, { status });
		}
	}
}
