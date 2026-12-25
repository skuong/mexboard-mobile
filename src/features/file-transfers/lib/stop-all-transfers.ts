import { fileUploadModule } from './file-upload-module';
import { stopAllRunningTransfers } from './running-transfers';

/** Stops every upload and download, also in the background, since their account signed out. */
export function stopAllTransfers() {
	stopAllRunningTransfers();
	for (const { transferId } of fileUploadModule?.getUploads() ?? []) {
		fileUploadModule?.cancel(transferId);
	}
}
