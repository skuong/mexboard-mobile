import { describe, expect, it } from 'vitest';
import { getReleaseStep } from '../release-step.ts';

describe('what a push to main leads to', () => {
	it('is nothing when no commit needs a release', () => {
		expect(getReleaseStep('1.1.0', undefined)).toBe('none');
	});

	it('is a release PR while package.json has the old version', () => {
		expect(getReleaseStep('1.0.0', '1.1.0')).toBe('open-pull-request');
	});

	it('is publishing once the release PR has set the next version', () => {
		expect(getReleaseStep('1.1.0', '1.1.0')).toBe('publish');
	});
});
