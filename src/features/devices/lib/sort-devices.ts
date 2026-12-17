import type { UserDevice } from '../devices-query';

/** Connected devices first, then the most recently seen. */
export function sortDevices<Device extends Pick<UserDevice, 'isConnected' | 'lastSeenAt'>>(
	devices: Device[],
): Device[] {
	return [...devices].sort(
		(first, second) =>
			Number(second.isConnected) - Number(first.isConnected) ||
			second.lastSeenAt - first.lastSeenAt,
	);
}
