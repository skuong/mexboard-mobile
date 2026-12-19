import { describe, expect, it } from 'vitest';
import { pointOnPad } from '../lib/point-on-pad';

const pad = { x: 20, y: 400, width: 320, height: 180 };

describe('pointOnPad', () => {
	it('places a touch on the pad from 0 to 1 each way', () => {
		expect(pointOnPad({ pageX: 180, pageY: 490 }, pad)).toEqual({ x: 0.5, y: 0.5 });
	});

	it('keeps a finger that slid past the edge on the pad', () => {
		expect(pointOnPad({ pageX: 0, pageY: 700 }, pad)).toEqual({ x: 0, y: 1 });
	});
});
