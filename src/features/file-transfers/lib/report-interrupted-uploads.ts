import { useToastStore } from '@/features/toast/toast-store';
import { countFiles } from './count-files';
import { cancelTransfer, type FileTransferClient } from './file-transfer-api';
import { fileUploadModule } from './file-upload-module';

/** Says which files weren't sent because Android closed the app, and frees their space on the server. */
export function reportInterruptedUploads(client: FileTransferClient) {
	const interrupted = fileUploadModule?.takeInterruptedUploads() ?? [];
	if (interrupted.length === 0) return;
	const fileCount = interrupted.reduce((total, upload) => total + upload.fileCount, 0);
	useToastStore.getState().showToast({
		title: `${countFiles(fileCount)} not sent`,
		message: 'Android closed Mexboard before the upload finished. Send again to try once more.',
	});
	for (const { transferId } of interrupted) {
		cancelTransfer(client, transferId).catch(() => undefined);
	}
}
