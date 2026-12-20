import { describe, expect, it } from 'vitest';
import { otherPlace, PAD_MOVE_DISTANCE, placeAfterDrag } from '../lib/laser-pad-place';

describe('placeAfterDrag', () => {
	it('moves the pad below the buttons after a long enough drag down', () => {
		expect(placeAfterDrag('above', PAD_MOVE_DISTANCE)).toBe('below');
	});

	it('moves the pad back above after a long enough drag up', () => {
		expect(placeAfterDrag('below', -PAD_MOVE_DISTANCE)).toBe('above');
	});

	it('leaves the pad where it is after a short slip or a drag the wrong way', () => {
		expect(placeAfterDrag('above', PAD_MOVE_DISTANCE - 1)).toBe('above');
		expect(placeAfterDrag('above', -200)).toBe('above');
		expect(placeAfterDrag('below', 200)).toBe('below');
	});

	it('names the other side', () => {
		expect(otherPlace('above')).toBe('below');
		expect(otherPlace('below')).toBe('above');
	});
});
