import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants/query-keys';
import { getDeviceId } from '@/features/devices/lib/device-id';

/** This install's device id, or undefined while it's being read from storage. */
export function useDeviceId(): string | undefined {
	const { data } = useQuery({
		queryKey: [QUERY_KEYS.DEVICE_ID],
		queryFn: getDeviceId,
		staleTime: Infinity,
	});
	return data;
}
