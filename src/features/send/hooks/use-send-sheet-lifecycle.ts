import { useEffect, useLayoutEffect } from 'react';
import { useFileTransferStore } from '@/features/file-transfers/file-transfer-store';
import { useFilesToSendStore } from '@/features/file-transfers/files-to-send-store';
import { removeSendCopies } from '@/features/file-transfers/lib/copy-to-send-cache';
import { type SendKind, useSendSheetStore } from '../send-sheet-store';

function isUploading(transferId: string | null): boolean {
	if (!transferId) return false;
	return useFileTransferStore.getState().outgoing[transferId]?.status === 'uploading';
}

/**
 * Starts the Send sheet on its tab and with any shared text, and lets go of
 * the files it holds when it closes, unless they are still uploading. Files
 * that were sent remove their own copies once the upload ends.
 */
export function useSendSheetLifecycle(kind: SendKind, sharedText: string | undefined) {
	// biome-ignore lint/correctness/useExhaustiveDependencies: the sheet starts once, with what opened it.
	useLayoutEffect(() => {
		useSendSheetStore.getState().open(kind, sharedText);
	}, []);

	useEffect(
		() => () => {
			if (isUploading(useSendSheetStore.getState().fileTransferId)) return;
			const { files, clearFiles } = useFilesToSendStore.getState();
			removeSendCopies(files);
			clearFiles();
		},
		[],
	);
}
