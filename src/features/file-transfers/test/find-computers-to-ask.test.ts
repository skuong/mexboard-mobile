import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { UserDevice } from '@/features/devices/devices-query';
import { findComputersToAsk } from '../lib/find-computers-to-ask';

const settings = vi.hoisted(() => ({ shareFilesDirectly: true }));
const phone = vi.hoisted(() => ({ isOnLocalNetwork: true }));

vi.mock('../lib/is-on-local-network', () => ({ isOnLocalNetwork: () => phone.isOnLocalNetwork }));
vi.mock('@/features/settings/settings-store', () => ({
	useSettingsStore: { getState: () => settings },
}));

function device(id: string, change: Partial<UserDevice>): UserDevice {
	return { id, platform: 'linux', isConnected: true, ...change } as UserDevice;
}

const recipients = [
	device('laptop', {}),
	device('away', { isConnected: false }),
	device('tablet', { platform: 'android' }),
];

describe('findComputersToAsk', () => {
	beforeEach(() => {
		settings.shareFilesDirectly = true;
		phone.isOnLocalNetwork = true;
	});

	it('picks the computers that are connected', () => {
		expect(findComputersToAsk(recipients)).toEqual(['laptop']);
	});

	it('asks nobody when the phone has only mobile data', () => {
		phone.isOnLocalNetwork = false;
		expect(findComputersToAsk(recipients)).toEqual([]);
	});

	it('asks nobody when the user turned it off', () => {
		settings.shareFilesDirectly = false;
		expect(findComputersToAsk(recipients)).toEqual([]);
	});
});
