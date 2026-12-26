import { getNetworkStateAsync, NetworkStateType } from 'expo-network';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { UserDevice } from '@/features/devices/devices-query';
import { findComputersToAsk } from '../lib/find-computers-to-ask';

const settings = vi.hoisted(() => ({ shareFilesDirectly: true }));

vi.mock('expo-network', () => ({
	getNetworkStateAsync: vi.fn(),
	NetworkStateType: { WIFI: 'WIFI', CELLULAR: 'CELLULAR' },
}));
vi.mock('@/features/settings/settings-store', () => ({
	useSettingsStore: { getState: () => settings },
}));

function device(id: string, change: Partial<UserDevice>): UserDevice {
	return { id, platform: 'linux', isConnected: true, ...change } as UserDevice;
}

const laptop = device('laptop', {});
const recipients = [
	laptop,
	device('away', { isConnected: false }),
	device('tablet', { platform: 'android' }),
];

function beOn(type: NetworkStateType) {
	vi.mocked(getNetworkStateAsync).mockResolvedValue({ type });
}

describe('findComputersToAsk', () => {
	beforeEach(() => {
		settings.shareFilesDirectly = true;
		beOn(NetworkStateType.WIFI);
	});

	it('picks the computers that are connected', async () => {
		expect(await findComputersToAsk(recipients)).toEqual(['laptop']);
	});

	it('asks nobody on mobile data', async () => {
		beOn(NetworkStateType.CELLULAR);
		expect(await findComputersToAsk(recipients)).toEqual([]);
	});

	it('asks nobody when the user turned it off', async () => {
		settings.shareFilesDirectly = false;
		expect(await findComputersToAsk(recipients)).toEqual([]);
	});
});
