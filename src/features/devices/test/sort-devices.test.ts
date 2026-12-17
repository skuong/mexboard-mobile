import { describe, expect, it } from 'vitest';
import { sortDevices } from '../lib/sort-devices';

describe('sortDevices', () => {
	it('puts connected devices first, then the most recently seen', () => {
		const devices = [
			{ id: 'old', isConnected: false, lastSeenAt: 1 },
			{ id: 'connected', isConnected: true, lastSeenAt: 2 },
			{ id: 'recent', isConnected: false, lastSeenAt: 3 },
		];
		expect(sortDevices(devices).map((device) => device.id)).toEqual(['connected', 'recent', 'old']);
	});
});
