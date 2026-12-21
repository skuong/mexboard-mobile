import { queryOptions } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants/query-keys';
import { apiFetch } from '@/lib/api-fetch';

export type DevicePlatform = 'ios' | 'android' | 'linux' | 'windows' | 'macos';

/**
 * Which sync key a device holds, compared with the account's:
 * `current` can read new clips, `old` has a key from before a reset,
 * `none` has no key, and `unknown` is an older app that doesn't say.
 */
export type SyncKeyState = 'current' | 'old' | 'none' | 'unknown';

export type UserDevice = {
	id: string;
	name: string;
	platform: DevicePlatform;
	canReceivePush: boolean;
	showClipInNotifications: boolean;
	lastSeenAt: number;
	/** Whether the device has a sync connection open right now. */
	isConnected: boolean;
	syncKeyState: SyncKeyState;
	/** False for apps from before file sending, which can't open sent files. */
	canReceiveFiles: boolean;
	/** False for apps from before compression, and left out by older servers. */
	canReceiveCompressedFiles?: boolean;
};

/** The signed-in user's registered devices (GET /api/devices). */
export function devicesQuery(sessionToken: string) {
	return queryOptions({
		queryKey: [QUERY_KEYS.DEVICES],
		queryFn: async () => {
			const { devices } = await apiFetch<{ devices: UserDevice[] }>('/api/devices', sessionToken);
			return devices;
		},
	});
}
