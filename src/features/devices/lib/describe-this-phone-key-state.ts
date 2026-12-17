import type { AccountEncryption } from '@/features/sync-encryption/sync-encryption-store';
import type { SyncKeyState } from '../devices-query';

/**
 * This phone's key compared with the account's, worked out on the phone so it
 * is right before the server has heard about a change.
 */
export function describeThisPhoneKeyState(
	heldKeyId: string | null,
	account: AccountEncryption,
): SyncKeyState {
	if (account.state === 'unknown') return 'unknown';
	if (heldKeyId === null) return 'none';
	return account.state === 'on' && heldKeyId === account.keyId ? 'current' : 'old';
}
