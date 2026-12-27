import { useFileSendBlock } from '../hooks/use-file-send-block';
import { useSheetTransfer } from '../hooks/use-sheet-transfer';
import { FileSendBlockNotice } from './file-send-block-notice';
import { FileTransferView } from './file-transfer-view';
import { PickAndSendFiles } from './pick-and-send-files';

export function SendFilesTab() {
	const { activeTransferId } = useSheetTransfer();
	const block = useFileSendBlock();

	if (activeTransferId) return <FileTransferView transferId={activeTransferId} />;
	if (block) return <FileSendBlockNotice block={block} />;
	return <PickAndSendFiles />;
}
