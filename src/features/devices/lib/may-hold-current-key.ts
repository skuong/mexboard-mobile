import type { AccountEncryption } from '@/features/sync-encryption/sync-encryption-store';
import type { UserDevice } from '../devices-query';

/** Whether the device can have the key that the account's clips are sealed with now. */
export function mayHoldCurrentKey(
	device: Pick<UserDevice, 'syncKeyState'>,
	account: AccountEncryption,
): boolean {
	return (
		account.state === 'on' &&
		(device.syncKeyState === 'current' || device.syncKeyState === 'unknown')
	);
}
