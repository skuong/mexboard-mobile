import { useSheetTransfer } from '../hooks/use-sheet-transfer';
import { FileTransferView } from './file-transfer-view';
import { PickAndSendFiles } from './pick-and-send-files';

/** The Send sheet's Files tab: picking files and who gets them, then the upload's progress. */
export function SendFilesTab() {
	const { activeTransferId } = useSheetTransfer();

	if (activeTransferId) return <FileTransferView transferId={activeTransferId} />;
	return <PickAndSendFiles />;
}
