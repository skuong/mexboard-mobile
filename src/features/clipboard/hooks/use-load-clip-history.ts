import { useEffect } from 'react';
import { useAccountId } from '@/features/auth/hooks/use-account-id';
import { useClipStore } from '@/features/clipboard/clip-store';

export function useLoadClipHistory() {
	const accountId = useAccountId();
	const loadHistory = useClipStore((state) => state.loadHistory);

	useEffect(() => {
		loadHistory(accountId).catch((error) => console.warn('Loading clips failed', error));
	}, [accountId, loadHistory]);
}
