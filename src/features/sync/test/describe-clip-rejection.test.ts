import { expect, it } from 'vitest';
import { describeClipRejection } from '../lib/describe-clip-rejection';

it('says when syncing starts again after the daily limit', () => {
	expect(describeClipRejection('daily-limit')).toContain('midnight UTC');
});

it('passes on a reason it has no words for', () => {
	expect(describeClipRejection('something-new')).toBe('Mexboard refused it (something-new).');
});
