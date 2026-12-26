import { useMutation, useQueryClient } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants/query-keys';
import { useSessionToken } from '@/features/sync-encryption/hooks/use-session-token';
import { resetSyncKey } from '@/features/sync-encryption/lib/manage-sync-encryption';
import { useToastStore } from '@/features/toast/toast-store';
import type { UserDevice } from '../devices-query';
import { removeUserDevice } from '../lib/remove-user-device';

type DeviceRemoval = { device: UserDevice; makesNewKey: boolean };

/**
 * Removes another device, then replaces the encryption key if asked. In that order, so the
 * removed device never hears about the new key.
 */
export function useRemoveDevice() {
	const sessionToken = useSessionToken();
	const queryClient = useQueryClient();
	const showToast = useToastStore((state) => state.showToast);

	return useMutation({
		mutationFn: async ({ device, makesNewKey }: DeviceRemoval) => {
			if (!sessionToken) throw new Error('Sign in again to remove a device.');
			await removeUserDevice(sessionToken, device.id);
			if (!makesNewKey) return;
			await resetSyncKey(sessionToken).catch(() => {
				throw new Error(
					"It was removed, but the new key wasn't made. Open encryption to try again.",
				);
			});
		},
		onSuccess: (_, { device, makesNewKey }) =>
			showToast({
				title: `${device.name} was removed`,
				message: makesNewKey ? 'Your other devices now need your approval again.' : undefined,
			}),
		onError: (error) => showToast({ title: "That didn't work", message: error.message }),
		onSettled: () => queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.DEVICES] }),
	});
}
