import { describe, expect, it } from 'vitest';
import { findFileSendBlock } from '../lib/find-file-send-block';

const readyPhone = { isOffline: false, encryption: 'on', hasNoOtherDevice: false } as const;

describe('findFileSendBlock', () => {
	it('lets a ready phone pick files', () => {
		expect(findFileSendBlock(readyPhone)).toBeNull();
	});

	it('does not wait for encryption to be known', () => {
		expect(findFileSendBlock({ ...readyPhone, encryption: 'unknown' })).toBeNull();
	});

	it('names what is in the way', () => {
		expect(findFileSendBlock({ ...readyPhone, isOffline: true })).toBe('offline');
		expect(findFileSendBlock({ ...readyPhone, encryption: 'off' })).toBe('encryption-off');
		expect(findFileSendBlock({ ...readyPhone, encryption: 'needs-approval' })).toBe(
			'needs-approval',
		);
		expect(findFileSendBlock({ ...readyPhone, hasNoOtherDevice: true })).toBe('no-other-device');
	});

	it('asks for encryption before another device', () => {
		const phone = { ...readyPhone, encryption: 'off', hasNoOtherDevice: true } as const;
		expect(findFileSendBlock(phone)).toBe('encryption-off');
	});
});
