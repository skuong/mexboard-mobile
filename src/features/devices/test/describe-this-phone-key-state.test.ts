import { describe, expect, it } from 'vitest';
import { describeThisPhoneKeyState } from '../lib/describe-this-phone-key-state';

const ACCOUNT_KEY_ID = 'a'.repeat(22);
const OLD_KEY_ID = 'b'.repeat(22);
const ENCRYPTION_ON = { state: 'on', keyId: ACCOUNT_KEY_ID } as const;

describe('describeThisPhoneKeyState', () => {
	it("is current when this phone holds the account's key", () => {
		expect(describeThisPhoneKeyState(ACCOUNT_KEY_ID, ENCRYPTION_ON)).toBe('current');
	});

	it('is old when this phone holds a key from before a reset', () => {
		expect(describeThisPhoneKeyState(OLD_KEY_ID, ENCRYPTION_ON)).toBe('old');
	});

	it('is none when this phone holds no key', () => {
		expect(describeThisPhoneKeyState(null, ENCRYPTION_ON)).toBe('none');
	});

	it('is unknown until the account setting is known', () => {
		expect(describeThisPhoneKeyState(ACCOUNT_KEY_ID, { state: 'unknown' })).toBe('unknown');
	});
});
