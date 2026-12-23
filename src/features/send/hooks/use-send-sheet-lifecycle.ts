import { useEffect, useLayoutEffect } from 'react';
import { useFileTransferStore } from '@/features/file-transfers/file-transfer-store';
import { useFilesToSendStore } from '@/features/file-transfers/files-to-send-store';
import { clearSendCache } from '@/features/file-transfers/lib/copy-to-send-cache';
import { type SendKind, useSendSheetStore } from '../send-sheet-store';

/**
 * Starts the Send sheet on its tab and with any shared text, and lets go of
 * the picked files when it closes, unless they are still uploading.
 */
export function useSendSheetLifecycle(kind: SendKind, sharedText: string | undefined) {
	const transferId = useSendSheetStore((state) => state.fileTransferId);
	const status = useFileTransferStore((state) =>
		transferId ? state.outgoing[transferId]?.status : null,
	);

	// biome-ignore lint/correctness/useExhaustiveDependencies: the sheet starts once, with what opened it.
	useLayoutEffect(() => {
		useSendSheetStore.getState().open(kind, sharedText);
	}, []);

	// The copies in the cache are only needed until the upload ends.
	useEffect(() => {
		if (status && status !== 'uploading') clearSendCache();
	}, [status]);

	useEffect(
		() => () => {
			const { fileTransferId } = useSendSheetStore.getState();
			const outgoing = fileTransferId && useFileTransferStore.getState().outgoing[fileTransferId];
			if (outgoing && outgoing.status === 'uploading') return;
			useFilesToSendStore.getState().clearFiles();
			if (!fileTransferId) clearSendCache();
		},
		[],
	);
}
