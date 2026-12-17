import { useQuery } from '@tanstack/react-query';
import { useIsFocused } from 'expo-router';
import { useState } from 'react';
import { useSessionToken } from '@/features/sync-encryption/hooks/use-session-token';
import { devicesQuery, type UserDevice } from '../devices-query';
import { sortDevices } from '../lib/sort-devices';
import { useDeviceId } from './use-device-id';
import { type ThisPhone, useThisPhone } from './use-this-phone';

/** How often the list is refreshed while the Devices tab is on screen. */
const REFRESH_INTERVAL_MS = 15_000;

export type DeviceList = {
	thisPhone: ThisPhone;
	otherDevices: UserDevice[];
	isLoading: boolean;
	hasError: boolean;
	/** True while a refresh the user asked for (pull to refresh) is loading. */
	isRefreshing: boolean;
	refresh: () => Promise<void>;
};

/** The user's devices for the Devices tab: this phone, then the others, connected first. */
export function useDeviceList(): DeviceList {
	const sessionToken = useSessionToken();
	const deviceId = useDeviceId();
	const isFocused = useIsFocused();
	const [isRefreshing, setIsRefreshing] = useState(false);
	const query = useQuery({
		...devicesQuery(sessionToken ?? ''),
		enabled: !!sessionToken,
		refetchInterval: isFocused ? REFRESH_INTERVAL_MS : false,
	});
	const devices = query.data ?? [];
	const thisPhone = useThisPhone(devices.find((device) => device.id === deviceId));

	return {
		thisPhone,
		otherDevices: sortDevices(devices.filter((device) => device.id !== deviceId)),
		isLoading: query.isPending,
		hasError: query.isError,
		isRefreshing,
		refresh: async () => {
			setIsRefreshing(true);
			await query.refetch();
			setIsRefreshing(false);
		},
	};
}
