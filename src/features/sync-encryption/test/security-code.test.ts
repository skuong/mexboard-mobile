import { describe, expect, it } from 'vitest';
import { getSecurityCode } from '../lib/security-code';

describe('getSecurityCode', () => {
	it('shows the first 16 characters of the key id in groups of four, like the desktop app', () => {
		expect(getSecurityCode('JSBzoTuK6TP0tbsAxyz123')).toBe('JSBz · oTuK · 6TP0 · tbsA');
	});
});
