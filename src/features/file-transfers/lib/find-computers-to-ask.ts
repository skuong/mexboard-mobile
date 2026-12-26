import type { DevicePlatform, UserDevice } from '@/features/devices/devices-query';
import { useSettingsStore } from '@/features/settings/settings-store';
import { isOnMobileData } from './is-on-mobile-data';

const COMPUTER_PLATFORMS: DevicePlatform[] = ['linux', 'windows', 'macos'];

export async function findComputersToAsk(recipients: UserDevice[]): Promise<string[]> {
	if (!useSettingsStore.getState().shareFilesDirectly) return [];
	if (await isOnMobileData()) return [];

	return recipients
		.filter(({ isConnected, platform }) => isConnected && COMPUTER_PLATFORMS.includes(platform))
		.map(({ id }) => id);
}
