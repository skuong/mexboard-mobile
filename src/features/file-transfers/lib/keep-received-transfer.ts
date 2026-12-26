import type { File } from 'expo-file-system';
import { type IncomingTransfer, useFileTransferStore } from '../file-transfer-store';
import { saveTransferDetails } from './received-files-folder';

/** Lists a transfer as received once its files are saved, also after the app is closed. */
export function keepReceivedTransfer(transfer: IncomingTransfer, savedFiles: File[]) {
	const received: IncomingTransfer = {
		...transfer,
		status: 'received',
		savedUris: savedFiles.map((file) => file.uri),
		receivedBytes: transfer.totalBytes,
		receivedAt: Date.now(),
	};
	saveTransferDetails(received);
	useFileTransferStore.getState().putIncoming(received);
}
