import { describe, expect, it } from 'vitest';
import { readTileLink } from '../lib/read-tile-link';

describe('readTileLink', () => {
	it('reads the tab from a link a tile opened', () => {
		expect(readTileLink('mexboard://send?kind=files&tap=1798214400000')).toBe('files');
		expect(readTileLink('mexboard://send?kind=text&tap=1798214400000')).toBe('text');
		expect(readTileLink('/send?kind=files&tap=1')).toBe('files');
	});

	it('ignores links that no tile opened', () => {
		expect(readTileLink('mexboard://send?kind=files')).toBeNull();
		expect(readTileLink('mexboard://devices?tap=1')).toBeNull();
		expect(readTileLink('mexboard://send?kind=photos&tap=1')).toBeNull();
		expect(readTileLink('mexboard:///api/auth/magic-link/verify?token=abc')).toBeNull();
	});
});
