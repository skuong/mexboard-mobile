import { describe, expect, it } from 'vitest';
import { describeSendTarget } from '../lib/describe-send-target';

describe('describeSendTarget', () => {
	it('says "all your devices" when none were chosen', () => {
		expect(describeSendTarget([])).toBe('all your devices');
	});

	it('names the one chosen device', () => {
		expect(describeSendTarget(['ThinkPad'])).toBe('ThinkPad');
	});

	it('counts several chosen devices', () => {
		expect(describeSendTarget(['ThinkPad', 'Workstation'])).toBe('2 devices');
	});
});
