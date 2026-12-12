import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants/query-keys';
import type { UserDevice } from '@/features/devices/devices-query';
import { findDeviceName } from '@/features/devices/lib/device-name';

/**
 * A device's name from the cached device list, updating when the list loads.
 * Only reads the cache: useDeviceRegistration is what fetches the list.
 */
export function useDeviceName(deviceId: string | null): string {
	const { data: devices = [] } = useQuery<UserDevice[]>({
		queryKey: [QUERY_KEYS.DEVICES],
		enabled: false,
	});
	return findDeviceName(devices, deviceId);
}
