import { describe, expect, it } from 'vitest';
import { addToChangelog } from '../changelog.ts';

describe('the changelog', () => {
	it('starts with the first release', () => {
		expect(addToChangelog('', '# 1.1.0')).toBe('# 1.1.0\n');
	});

	it('puts a new release above the older ones', () => {
		expect(addToChangelog('# 1.1.0\n', '# 1.2.0')).toBe('# 1.2.0\n\n# 1.1.0\n');
	});
});
