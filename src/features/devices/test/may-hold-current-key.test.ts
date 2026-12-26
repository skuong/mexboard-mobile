import { describe, expect, it } from 'vitest';
import { mayHoldCurrentKey } from '../lib/may-hold-current-key';

const encrypted = { state: 'on', keyId: 'key-1' } as const;

describe('whether a removed device may still hold the encryption key', () => {
	it('is true when the device has the key, or never said', () => {
		expect(mayHoldCurrentKey({ syncKeyState: 'current' }, encrypted)).toBe(true);
		expect(mayHoldCurrentKey({ syncKeyState: 'unknown' }, encrypted)).toBe(true);
	});

	it('is false when the device has an old key or none', () => {
		expect(mayHoldCurrentKey({ syncKeyState: 'old' }, encrypted)).toBe(false);
		expect(mayHoldCurrentKey({ syncKeyState: 'none' }, encrypted)).toBe(false);
	});

	it('is false while encryption is off', () => {
		expect(mayHoldCurrentKey({ syncKeyState: 'current' }, { state: 'off' })).toBe(false);
	});
});
