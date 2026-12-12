import { useEffect } from 'react';
import { useClipStore } from '@/features/clipboard/clip-store';

/** Reads the saved clip history from the database once. */
export function useLoadClipHistory() {
	const loadHistory = useClipStore((state) => state.loadHistory);

	useEffect(() => {
		loadHistory();
	}, [loadHistory]);
}
