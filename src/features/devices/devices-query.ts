import { queryOptions } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api-fetch';

export type UserDevice = {
	id: string;
	name: string;
	platform: 'ios' | 'android' | 'linux' | 'windows' | 'macos';
	canReceivePush: boolean;
	showClipInNotifications: boolean;
	lastSeenAt: number;
};

/** The signed-in user's registered devices (GET /api/devices). */
export function devicesQuery(sessionToken: string) {
	return queryOptions({
		queryKey: ['devices'],
		queryFn: async () => {
			const { devices } = await apiFetch<{ devices: UserDevice[] }>('/api/devices', sessionToken);
			return devices;
		},
	});
}
