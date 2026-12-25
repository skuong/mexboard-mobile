import { useEffect, useLayoutEffect, useRef } from 'react';
import { useFileTransferStore } from '@/features/file-transfers/file-transfer-store';
import { letGoOfFiles, showEarlierTransfer } from '../lib/send-sheet-files';
import { useSendLinkStore } from '../send-link-store';
import { type SendKind, useSendSheetStore } from '../send-sheet-store';

export type SendSheetParams = {
	kind?: SendKind;
	/** Text shared from another app. */
	text?: string;
	/** When a Quick Settings tile opened the sheet, which tells one tap from the next. */
	tap?: string;
};

/** A tile tapped while the sheet is open changes the tab, and keeps files that weren't sent yet. */
function showTab(kind: SendKind) {
	const { fileTransferId, setKind } = useSendSheetStore.getState();
	const { outgoing } = useFileTransferStore.getState();
	if (fileTransferId && outgoing[fileTransferId]?.status === 'sent') letGoOfFiles();
	setKind(kind);
}

/** Starts the Send sheet with what opened it, and lets go of its files when it closes. */
export function useSendSheetLifecycle({ kind = 'text', text, tap }: SendSheetParams) {
	const lastTap = useRef(tap);

	// biome-ignore lint/correctness/useExhaustiveDependencies: the sheet starts once, with what opened it.
	useLayoutEffect(() => {
		useSendLinkStore.getState().clear();
		useSendSheetStore.getState().open(kind, text);
		if (kind === 'files') showEarlierTransfer();
		return letGoOfFiles;
	}, []);

	useEffect(() => {
		if (tap === lastTap.current) return;
		lastTap.current = tap;
		useSendLinkStore.getState().clear();
		showTab(kind);
	}, [tap, kind]);
}
