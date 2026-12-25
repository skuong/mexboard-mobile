import { useFileTransferStore } from '@/features/file-transfers/file-transfer-store';
import { takeTextFromTile } from '@/features/quick-send/lib/take-text-from-tile';
import { type SendKind, useSendSheetStore } from '../send-sheet-store';
import { letGoOfFiles, showEarlierTransfer } from './send-sheet-files';
import { forgetUnfinishedSend } from './unfinished-send';

/** What opened the Send sheet. */
export type SendSheetParams = {
	kind?: SendKind;
	/** Text shared from another app, or of a clip that was only saved on this phone. */
	text?: string;
	/** When a Quick Settings tile opened the sheet, which tells one tap from the next. */
	tap?: string;
};

export function openSendSheet({ kind = 'text', text, tap }: SendSheetParams) {
	const initialText = tap ? takeTextFromTile() : text;
	useSendSheetStore.getState().open(kind, initialText);
	if (kind === 'files') showEarlierTransfer();
}

/**
 * A tile tapped while the sheet is open changes the tab, and keeps files that weren't sent yet.
 * Text that the tile brings takes the place of what was there.
 */
export function showWhatTileAskedFor({ kind = 'text' }: SendSheetParams) {
	const { fileTransferId, setKind, setText } = useSendSheetStore.getState();
	const { outgoing } = useFileTransferStore.getState();
	if (fileTransferId && outgoing[fileTransferId]?.status === 'sent') letGoOfFiles();
	setKind(kind);
	const text = takeTextFromTile();
	if (text) setText(text);
}

export function closeSendSheet() {
	letGoOfFiles();
	useSendSheetStore.getState().close();
	forgetUnfinishedSend().catch((error) =>
		console.warn('Forgetting an unfinished send failed', error),
	);
}
