import { useQuery } from '@tanstack/react-query';
import { useSessionToken } from '@/features/sync-encryption/hooks/use-session-token';
import { devicesQuery } from '../devices-query';
import { sortDevices } from '../lib/sort-devices';
import { useDeviceId } from './use-device-id';

/** The user's devices other than this phone, connected first. Empty until `isLoaded`. */
export function useOtherDevices() {
	const sessionToken = useSessionToken();
	const deviceId = useDeviceId();
	const { data, isFetching, refetch } = useQuery({
		...devicesQuery(sessionToken ?? ''),
		enabled: !!sessionToken,
	});
	const otherDevices = (data ?? []).filter((device) => device.id !== deviceId);

	return {
		otherDevices: sortDevices(otherDevices),
		isLoaded: !!data && !!deviceId,
		isFetching,
		refetch,
	};
}
