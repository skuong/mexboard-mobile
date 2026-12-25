import { useLayoutEffect } from 'react';
import { letGoOfFiles, showUploadUnderWay } from '../lib/send-sheet-files';
import { type SendKind, useSendSheetStore } from '../send-sheet-store';

export type SendSheetParams = {
	kind?: SendKind;
	/** Text shared from another app. */
	text?: string;
};

/** Starts the Send sheet with what opened it, and lets go of its files when it closes. */
export function useSendSheetLifecycle({ kind = 'text', text }: SendSheetParams) {
	// biome-ignore lint/correctness/useExhaustiveDependencies: the sheet starts once, with what opened it.
	useLayoutEffect(() => {
		useSendSheetStore.getState().open(kind, text);
		if (kind === 'files') showUploadUnderWay();
		return letGoOfFiles;
	}, []);
}
