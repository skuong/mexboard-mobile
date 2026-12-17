import { useQuery } from '@tanstack/react-query';
import { useSessionToken } from '@/features/sync-encryption/hooks/use-session-token';
import { devicesQuery, type UserDevice } from '../devices-query';
import { sortDevices } from '../lib/sort-devices';
import { useDeviceId } from './use-device-id';

/** The user's devices other than this phone, connected first. Empty while loading. */
export function useOtherDevices(): UserDevice[] {
	const sessionToken = useSessionToken();
	const deviceId = useDeviceId();
	const { data: devices = [] } = useQuery({
		...devicesQuery(sessionToken ?? ''),
		enabled: !!sessionToken,
	});
	return sortDevices(devices.filter((device) => device.id !== deviceId));
}
