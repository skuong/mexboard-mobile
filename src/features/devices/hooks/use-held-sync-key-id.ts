import { getKeyId } from '@/features/sync-encryption/lib/sync-key';
import { useSyncEncryptionStore } from '@/features/sync-encryption/sync-encryption-store';

/**
 * The id of the sync key this phone holds, null when it holds none, or
 * undefined until the key has been loaded (the account's setting is known
 * only after that). Reported to the server with the device registration.
 */
export function useHeldSyncKeyId(): string | null | undefined {
	const localKey = useSyncEncryptionStore((state) => state.localKey);
	const isLoaded = useSyncEncryptionStore((state) => state.account.state !== 'unknown');
	if (!isLoaded) return undefined;
	return localKey ? getKeyId(localKey) : null;
}
