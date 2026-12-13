import { describe, expect, it, vi } from 'vitest';
import { getPhoneModelName } from '../lib/phone-model-name';

vi.mock('expo-device', () => ({ brand: null, modelName: null }));

describe('getPhoneModelName', () => {
	it('puts the brand before the model', () => {
		expect(getPhoneModelName({ brand: 'vivo', modelName: 'Y03' })).toBe('Vivo Y03');
		expect(getPhoneModelName({ brand: 'samsung', modelName: 'SM-A556E' })).toBe('Samsung SM-A556E');
	});

	it("doesn't repeat a brand the model already names", () => {
		expect(getPhoneModelName({ brand: 'Apple', modelName: 'iPhone 15' })).toBe('iPhone 15');
		expect(getPhoneModelName({ brand: 'vivo', modelName: 'vivo 2334' })).toBe('Vivo 2334');
	});

	it('falls back when the model is unknown', () => {
		expect(getPhoneModelName({ brand: 'vivo', modelName: null })).toBe('Vivo phone');
		expect(getPhoneModelName({ brand: null, modelName: null })).toBe('Phone');
	});
});
