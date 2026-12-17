import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { QUERY_KEYS } from '@/constants/query-keys';
import { devicesQuery } from '@/features/devices/devices-query';
import { useDeviceId } from '@/features/devices/hooks/use-device-id';
import { useHeldSyncKeyId } from '@/features/devices/hooks/use-held-sync-key-id';
import { registerDevice } from '@/features/devices/lib/register-device';
import { requestPushToken } from '@/features/notifications/lib/request-push-token';
import { useSettingsStore } from '@/features/settings/settings-store';

/**
 * Keeps this phone's registration on the server up to date (on start and whenever the
 * notification settings or the held sync key change) and caches the user's device list.
 */
export function useDeviceRegistration(sessionToken: string) {
	const queryClient = useQueryClient();
	const deviceId = useDeviceId();
	const notificationsEnabled = useSettingsStore((state) => state.notificationsEnabled);
	const showClipInNotifications = useSettingsStore((state) => state.showClipInNotifications);
	const syncKeyId = useHeldSyncKeyId();
	useQuery(devicesQuery(sessionToken));

	useEffect(() => {
		if (!deviceId) return;

		const register = async () => {
			const pushTokenResult = notificationsEnabled ? await requestPushToken() : null;
			const pushToken = pushTokenResult?.status === 'granted' ? pushTokenResult.pushToken : null;
			await registerDevice(
				sessionToken,
				deviceId,
				{ pushToken, showClipInNotifications },
				syncKeyId,
			);
			await queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.DEVICES] });
		};

		register().catch((error) => console.warn('Device registration failed', error));
	}, [
		sessionToken,
		deviceId,
		notificationsEnabled,
		showClipInNotifications,
		syncKeyId,
		queryClient,
	]);
}
