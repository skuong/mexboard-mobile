import { getNetworkStateAsync, NetworkStateType } from 'expo-network';
import type { DevicePlatform, UserDevice } from '@/features/devices/devices-query';
import { useSettingsStore } from '@/features/settings/settings-store';

const COMPUTER_PLATFORMS: DevicePlatform[] = ['linux', 'windows', 'macos'];

export async function findComputersToAsk(recipients: UserDevice[]): Promise<string[]> {
	if (!useSettingsStore.getState().sendFilesDirectly) return [];

	const network = await getNetworkStateAsync().catch(() => null);
	if (network?.type === NetworkStateType.CELLULAR) return [];
	return recipients
		.filter(({ isConnected, platform }) => isConnected && COMPUTER_PLATFORMS.includes(platform))
		.map(({ id }) => id);
}
