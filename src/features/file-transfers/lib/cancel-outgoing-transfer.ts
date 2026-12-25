import { useFileTransferStore } from '../file-transfer-store';
import { cancelTransfer, type FileTransferClient } from './file-transfer-api';
import { fileUploadModule } from './file-upload-module';
import { stopRunningTransfer } from './running-transfers';

/**
 * Stops an upload, or takes back sent files that some devices haven't
 * downloaded yet. Devices that already received them keep them.
 */
export async function cancelOutgoingTransfer(client: FileTransferClient, transferId: string) {
	// A running upload cancels itself on the server once it stops.
	if (fileUploadModule?.cancel(transferId) || stopRunningTransfer(transferId)) return;
	await cancelTransfer(client, transferId);
	useFileTransferStore.getState().updateOutgoing(transferId, { status: 'cancelled' });
}
