import { useAccountId } from '@/features/auth/hooks/use-account-id';
import { useClipStore } from '@/features/clipboard/clip-store';

/** Whether the clips of whoever is signed in now are read, not those from just before. */
export function useIsHistoryLoaded(): boolean {
	const accountId = useAccountId();
	return useClipStore((state) => state.isHistoryLoaded && state.accountId === accountId);
}
