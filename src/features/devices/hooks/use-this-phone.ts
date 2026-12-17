import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { useSyncStore } from '@/features/sync/sync-store';
import { useSyncEncryptionStore } from '@/features/sync-encryption/sync-encryption-store';
import type { UserDevice } from '../devices-query';
import { describeThisPhoneKeyState } from '../lib/describe-this-phone-key-state';
import { useHeldSyncKeyId } from './use-held-sync-key-id';

export type ThisPhone = Pick<
	UserDevice,
	'name' | 'platform' | 'isConnected' | 'syncKeyState' | 'lastSeenAt'
>;

/**
 * This phone as the Devices tab shows it. Connection and key come from the
 * phone itself, so they are current even before the server's list catches up.
 */
export function useThisPhone(registered: UserDevice | undefined): ThisPhone {
	const syncStatus = useSyncStore((state) => state.status);
	const account = useSyncEncryptionStore((state) => state.account);
	const heldKeyId = useHeldSyncKeyId() ?? null;

	return {
		name: registered?.name ?? Device.deviceName ?? Device.modelName ?? 'This phone',
		platform: Platform.OS === 'ios' ? 'ios' : 'android',
		isConnected: syncStatus === 'live',
		syncKeyState: describeThisPhoneKeyState(heldKeyId, account),
		lastSeenAt: registered?.lastSeenAt ?? Date.now(),
	};
}
