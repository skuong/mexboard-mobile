import { useSyncEncryptionStore } from '@/features/sync-encryption/sync-encryption-store';

/** Whether the account uses end-to-end encryption, the only time sync keys matter. */
export function useIsEncryptionOn(): boolean {
	return useSyncEncryptionStore((state) => state.account.state === 'on');
}
