import { AppState } from 'react-native';
import { useSendSheetStore } from '@/features/send/send-sheet-store';
import { useToastStore } from '@/features/toast/toast-store';
import { type OutgoingTransfer, useFileTransferStore } from '../file-transfer-store';
import { useFilesToSendStore } from '../files-to-send-store';
import { countFiles } from './count-files';
import { removeSendCopies } from './send-copies';

export type TransferEnd =
	| { status: 'sent' | 'cancelled' }
	| { status: 'failed'; failureMessage: string };

/** The Send sheet shows how its own transfer ended, and a notification does while the app is away. */
function showEnd({ id, files, target }: OutgoingTransfer, end: TransferEnd) {
	const isOnSendSheet = useSendSheetStore.getState().fileTransferId === id;
	if (isOnSendSheet || end.status === 'cancelled' || AppState.currentState !== 'active') return;
	const { showToast } = useToastStore.getState();
	if (end.status === 'failed') {
		showToast({ title: "Your files weren't sent", message: end.failureMessage });
	} else {
		showToast({ title: `${countFiles(files.length)} sent`, message: `To ${target}` });
	}
}

/**
 * Records how an upload ended. The files' copies are removed unless the Send
 * sheet still lists them, or the upload failed and can be tried again there.
 */
export function endOutgoingTransfer(id: string, end: TransferEnd) {
	const { outgoing, updateOutgoing } = useFileTransferStore.getState();
	const transfer = outgoing[id];
	if (!transfer) return;
	updateOutgoing(id, end);
	showEnd(transfer, end);
	if (end.status === 'failed') return;
	const listedFiles = useFilesToSendStore.getState().files;
	removeSendCopies(transfer.files.filter((file) => !listedFiles.includes(file)));
}
