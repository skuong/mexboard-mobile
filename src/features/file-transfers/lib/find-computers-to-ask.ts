import type { DevicePlatform, UserDevice } from '@/features/devices/devices-query';
import { useSettingsStore } from '@/features/settings/settings-store';
import { isOnLocalNetwork } from './is-on-local-network';

const COMPUTER_PLATFORMS: DevicePlatform[] = ['linux', 'windows', 'macos'];

export function findComputersToAsk(recipients: UserDevice[]): string[] {
	if (!useSettingsStore.getState().shareFilesDirectly) return [];
	if (!isOnLocalNetwork()) return [];

	return recipients
		.filter(({ isConnected, platform }) => isConnected && COMPUTER_PLATFORMS.includes(platform))
		.map(({ id }) => id);
}
