import { describe, expect, it } from 'vitest';
import type { SendOutcome } from '@/features/send/lib/send-outcome';
import { describeSendOutcome } from '../lib/describe-send-outcome';

const outcomes: SendOutcome[] = [
	'sent',
	'signed-out',
	'encryption-not-ready',
	'too-long',
	'refused',
	'offline',
];

describe('describeSendOutcome', () => {
	it('says something for every outcome', () => {
		for (const outcome of outcomes) {
			expect(describeSendOutcome(outcome).length).toBeGreaterThan(0);
		}
	});

	it('names the limit when the clip is too long', () => {
		expect(describeSendOutcome('too-long')).toMatch(/262,144 characters/);
	});
});
