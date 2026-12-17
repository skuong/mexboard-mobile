import { describe, expect, it } from 'vitest';
import { toggleChosenDevice } from '../lib/toggle-chosen-device';

const laptop = { id: 'laptop' };
const desktop = { id: 'desktop' };

describe('toggleChosenDevice', () => {
	it('adds a device that was not chosen', () => {
		expect(toggleChosenDevice([laptop], desktop)).toEqual([laptop, desktop]);
	});

	it('takes out a device that was chosen', () => {
		expect(toggleChosenDevice([laptop, desktop], { id: 'laptop' })).toEqual([desktop]);
	});
});
