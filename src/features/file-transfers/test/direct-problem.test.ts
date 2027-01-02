import { describe, expect, it } from 'vitest';
import { explainServerRoute } from '../lib/direct-problem';

describe('explainServerRoute', () => {
	it('says what to change when the VPN on this phone is in the way', () => {
		expect(explainServerRoute('vpn-on-phone', 'Laptop', false)).toBe(
			"Going through the server, because this phone's VPN blocks your own network. To send directly, allow local network access in the VPN app.",
		);
	});

	it('names the computer that did not answer', () => {
		expect(explainServerRoute('no-answer', 'Laptop', false)).toBe(
			"Going through the server, because Laptop didn't answer on your network. A VPN or firewall on Laptop may be blocking it.",
		);
	});

	it('says that the progress starts over after the connection broke off', () => {
		expect(explainServerRoute('broken-off', 'Laptop', false)).toMatch(/^Starting again/);
	});

	it('speaks of the past once the files are sent', () => {
		expect(explainServerRoute('another-network', 'Laptop', true)).toBe(
			'Went through the server, because Laptop is on another network.',
		);
	});
});
