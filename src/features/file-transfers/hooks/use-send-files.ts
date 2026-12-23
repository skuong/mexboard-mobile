import { useState } from 'react';
import type { UserDevice } from '@/features/devices/devices-query';
import { useSendSheetStore } from '@/features/send/send-sheet-store';
import { useFileTransferStore } from '../file-transfer-store';
import { useFilesToSendStore } from '../files-to-send-store';
import { canUseCompression } from '../lib/chunk-compression';
import { describeSendError } from '../lib/describe-send-error';
import { sendFiles } from '../lib/send-files';

/**
 * Sends the files on the Send sheet's Files tab to the recipients, and keeps
 * the transfer's id in the sheet so it can show the upload's progress.
 */
export function useSendFiles(recipients: UserDevice[]) {
	const files = useFilesToSendStore((state) => state.files);
	const transferId = useSendSheetStore((state) => state.fileTransferId);
	const [isStarting, setIsStarting] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const send = async () => {
		const client = useFileTransferStore.getState().client;
		if (!client || recipients.length === 0 || files.length === 0) return;

		setIsStarting(true);
		setError(null);
		try {
			const toDeviceIds = recipients.map((device) => device.id);
			const canCompress =
				canUseCompression() && recipients.every((device) => device.canReceiveCompressedFiles);
			const id = await sendFiles(client, files, toDeviceIds, canCompress);
			useSendSheetStore.getState().setFileTransferId(id);
		} catch (sendError) {
			setError(describeSendError(sendError));
		} finally {
			setIsStarting(false);
		}
	};

	return { files, send, transferId, isStarting, error };
}
