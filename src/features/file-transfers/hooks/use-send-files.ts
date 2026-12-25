import type { UserDevice } from '@/features/devices/devices-query';
import { useSendSheetStore } from '@/features/send/send-sheet-store';
import { useFileTransferStore } from '../file-transfer-store';
import { useFilesToSendStore } from '../files-to-send-store';
import { canUseCompression } from '../lib/chunk-compression';
import { sendFiles } from '../lib/send-files';

/**
 * Sends the files on the Send sheet's Files tab to the recipients, and keeps
 * the transfer's id in the sheet so it can show the upload's progress.
 * Sending again after a failure starts a new transfer with the same files.
 */
export function useSendFiles(recipients: UserDevice[], target: string) {
	const files = useFilesToSendStore((state) => state.files);

	const send = () => {
		const { client, removeOutgoing } = useFileTransferStore.getState();
		const { fileTransferId: failedTransferId, setFileTransferId } = useSendSheetStore.getState();
		if (!client || recipients.length === 0 || files.length === 0) return;

		if (failedTransferId) removeOutgoing(failedTransferId);
		const transferId = sendFiles(client, {
			files,
			toDeviceIds: recipients.map((device) => device.id),
			target,
			canCompress:
				canUseCompression() && recipients.every((device) => !!device.canReceiveCompressedFiles),
		});
		setFileTransferId(transferId);
	};

	return { files, send };
}
