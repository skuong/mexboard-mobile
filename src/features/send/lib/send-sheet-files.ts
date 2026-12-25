import { useFileTransferStore } from '@/features/file-transfers/file-transfer-store';
import { useFilesToSendStore } from '@/features/file-transfers/files-to-send-store';
import { findTransferToShow, isUnderWay } from '@/features/file-transfers/lib/outgoing-transfers';
import { removeSendCopies } from '@/features/file-transfers/lib/send-copies';
import { useSendSheetStore } from '../send-sheet-store';

/**
 * Shows files that are already on their way, or that couldn't be sent and can
 * be tried again, unless others wait to be sent.
 */
export function showEarlierTransfer() {
	const { files, addFiles } = useFilesToSendStore.getState();
	const transfer = findTransferToShow(useFileTransferStore.getState().outgoing);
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
	const { outgoing, removeOutgoing } = useFileTransferStore.getState();
	const status = fileTransferId ? outgoing[fileTransferId]?.status : undefined;
	clearFiles();
	setFileTransferId(null);
	if (isUnderWay(status)) return;
	removeSendCopies(files);
	if (fileTransferId && status === 'failed') removeOutgoing(fileTransferId);
}
