import type { UserDevice } from '@/features/devices/devices-query';
import { queryClient } from '@/lib/query-client';

/**
 * The name the user gave a device, from the cached device list. Current desktop builds
 * don't register, so an unknown sender is assumed to be the desktop.
 */
export function getDeviceDisplayName(deviceId: string): string {
	const devices = queryClient.getQueryData<UserDevice[]>(['devices']) ?? [];
	return devices.find((device) => device.id === deviceId)?.name ?? 'desktop';
}
