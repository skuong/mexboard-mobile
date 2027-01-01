import { describe, expect, it } from 'vitest';
import { describeSendProblem } from '../lib/describe-send-problem';

describe('describeSendProblem', () => {
	it('explains every way sending can fail', () => {
		for (const problem of [
			'offline',
			'signed-out',
			'encryption-not-ready',
			'too-long',
			'refused',
			'daily-limit',
		] as const) {
			expect(describeSendProblem(problem).length).toBeGreaterThan(0);
		}
	});

	it('names the length limit', () => {
		expect(describeSendProblem('too-long')).toMatch(/262,144 characters/);
	});
});
