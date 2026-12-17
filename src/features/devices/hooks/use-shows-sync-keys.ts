import { useSyncEncryptionStore } from '@/features/sync-encryption/sync-encryption-store';

/** Keys only matter while the account uses end-to-end encryption. */
export function useShowsSyncKeys(): boolean {
	return useSyncEncryptionStore((state) => state.account.state === 'on');
}
