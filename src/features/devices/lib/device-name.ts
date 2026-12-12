import { QUERY_KEYS } from '@/constants/query-keys';
import type { UserDevice } from '@/features/devices/devices-query';
import { queryClient } from '@/lib/query-client';

/**
 * Shown for senders that aren't in the device list. Current desktop builds don't register
 * themselves, so an unknown sender is almost always the desktop.
 */
export const UNKNOWN_SENDER_NAME = 'your desktop';

export function findDeviceName(devices: UserDevice[], deviceId: string | null): string {
	const device = devices.find((candidate) => candidate.id === deviceId);
	return device?.name ?? UNKNOWN_SENDER_NAME;
}

/** For code outside React (toasts, notifications): reads the cached device list. */
export function getCachedDeviceName(deviceId: string | null): string {
	const devices = queryClient.getQueryData<UserDevice[]>([QUERY_KEYS.DEVICES]) ?? [];
	return findDeviceName(devices, deviceId);
}
