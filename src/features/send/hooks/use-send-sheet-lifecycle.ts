import { useEffect, useLayoutEffect, useRef } from 'react';
import {
	closeSendSheet,
	openSendSheet,
	type SendSheetParams,
	showWhatTileAskedFor,
} from '../lib/open-and-close-send-sheet';

/** Starts the Send sheet with what opened it, and lets go of its files when it closes. */
export function useSendSheetLifecycle(params: SendSheetParams) {
	const { kind, tap } = params;
	const lastTap = useRef(tap);

	// biome-ignore lint/correctness/useExhaustiveDependencies: the sheet starts once, with what opened it.
	useLayoutEffect(() => {
		openSendSheet(params);
		return closeSendSheet;
	}, []);

	useEffect(() => {
		if (tap === lastTap.current) return;
		lastTap.current = tap;
		showWhatTileAskedFor({ kind });
	}, [tap, kind]);
}
