import { useQuery } from '@tanstack/react-query';
import { authClient } from '@/features/auth/lib/auth-client';
import { devicesQuery } from '@/features/devices/devices-query';
import { findDeviceName } from '@/features/devices/lib/device-name';

/**
 * A device's name from the cached device list, updating when the list loads.
 * Only reads the cache (enabled: false): useDeviceRegistration is what fetches the list.
 * The full query definition is still passed so the cache entry always has a queryFn.
 */
export function useDeviceName(deviceId: string | null): string {
	const { data: session } = authClient.useSession();
	const { data: devices = [] } = useQuery({
		...devicesQuery(session?.session.token ?? ''),
		enabled: false,
	});
	return findDeviceName(devices, deviceId);
}
