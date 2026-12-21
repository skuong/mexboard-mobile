import { useState } from 'react';
import type { UserDevice } from '@/features/devices/devices-query';
import { useFileTransferStore } from '../file-transfer-store';
import { useFilesToSendStore } from '../files-to-send-store';
import { canUseCompression } from '../lib/chunk-compression';
import { describeSendError } from '../lib/describe-send-error';
import { sendFiles } from '../lib/send-files';

/**
 * Sends the files on the Send files screen. No chosen devices means every
 * other device that can receive files.
 */
export function useSendFiles(devicesThatCanReceive: UserDevice[]) {
	const files = useFilesToSendStore((state) => state.files);
	const [transferId, setTransferId] = useState<string | null>(null);
	const [isStarting, setIsStarting] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const send = async (chosenDevices: UserDevice[]) => {
		const client = useFileTransferStore.getState().client;
		const recipients = chosenDevices.length > 0 ? chosenDevices : devicesThatCanReceive;
		if (!client || recipients.length === 0 || files.length === 0) return;

		setIsStarting(true);
		setError(null);
		try {
			const toDeviceIds = recipients.map((device) => device.id);
			const canCompress =
				canUseCompression() && recipients.every((device) => device.canReceiveCompressedFiles);
			setTransferId(await sendFiles(client, files, toDeviceIds, canCompress));
		} catch (sendError) {
			setError(describeSendError(sendError));
		} finally {
			setIsStarting(false);
		}
	};

	return { files, send, transferId, isStarting, error };
}
