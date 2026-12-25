import { useFileTransferStore } from '@/features/file-transfers/file-transfer-store';
import { isUnderWay } from '@/features/file-transfers/lib/outgoing-transfers';
import { useSendSheetStore } from '../send-sheet-store';

/**
 * The files the Send sheet last started sending. `activeTransferId` is set while
 * they upload and once they are sent; after a failure or a cancel the sheet
 * goes back to its files, ready to try again.
 */
export function useSheetTransfer() {
	const transferId = useSendSheetStore((state) => state.fileTransferId);
	const transfer = useFileTransferStore((state) =>
		transferId ? state.outgoing[transferId] : undefined,
	);
	const isActive = isUnderWay(transfer?.status) || transfer?.status === 'sent';
	const failureMessage = transfer?.status === 'failed' ? (transfer.failureMessage ?? null) : null;
	return { activeTransferId: isActive ? transferId : null, failureMessage };
}
