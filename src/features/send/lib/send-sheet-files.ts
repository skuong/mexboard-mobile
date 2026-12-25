import {
	findUploadingTransfer,
	isUploading,
	useFileTransferStore,
} from '@/features/file-transfers/file-transfer-store';
import { useFilesToSendStore } from '@/features/file-transfers/files-to-send-store';
import { removeSendCopies } from '@/features/file-transfers/lib/send-copies';
import { useSendSheetStore } from '../send-sheet-store';

/** Shows files that are already on their way, unless others wait to be sent. */
export function showUploadUnderWay() {
	const { files, addFiles } = useFilesToSendStore.getState();
	const transfer = findUploadingTransfer(useFileTransferStore.getState());
	if (!transfer || files.length > 0) return;
	addFiles(transfer.files);
	useSendSheetStore.getState().setFileTransferId(transfer.id);
}

/**
 * Empties the Files tab, for more files or because the sheet closes. Files
 * still uploading remove their own copies once the upload ends.
 */
export function letGoOfFiles() {
	const { files, clearFiles } = useFilesToSendStore.getState();
	const { fileTransferId, setFileTransferId } = useSendSheetStore.getState();
	clearFiles();
	setFileTransferId(null);
	if (!isUploading(useFileTransferStore.getState(), fileTransferId)) removeSendCopies(files);
}
