import { describe, expect, it } from 'vitest';
import {
	formatElapsed,
	isStillRunning,
	PRESENTATION_TIMEOUT_MS,
	timerElapsedMs,
} from '../lib/presentation-freshness';
import { type PresentationState, parseDesktopMessage } from '../lib/remote-messages';

const state: PresentationState = {
	kind: 'presentation-state',
	sessionId: 'session',
	title: 'Mexboard sync',
	slideIndex: 0,
	slideCount: 4,
	clickIndex: 2,
	clickCount: 4,
	nextLabel: 'Laptop rises',
	notes: 'Copy on the phone first.',
	timer: { elapsedMs: 250_000, paused: false },
	slideImage: 'data:image/png;base64,AAAA',
};

describe('parseDesktopMessage', () => {
	it('reads a presentation state and its end', () => {
		expect(parseDesktopMessage(state)).toEqual(state);
		expect(parseDesktopMessage({ kind: 'presentation-ended', sessionId: 'session' })).toEqual({
			kind: 'presentation-ended',
			sessionId: 'session',
		});
	});

	it('ignores anything else', () => {
		expect(parseDesktopMessage({ ...state, slideCount: -1 })).toBeNull();
		expect(parseDesktopMessage({ ...state, slideImage: 'https://example.com/a.png' })).toBeNull();
		expect(parseDesktopMessage({ kind: 'presentation-hello' })).toBeNull();
		expect(parseDesktopMessage('hello')).toBeNull();
	});
});

describe('a running presentation', () => {
	const presentation = { deviceId: 'laptop', state, receivedAt: 1_000 };

	it('counts as ended once it goes quiet', () => {
		expect(isStillRunning(presentation, 1_000 + PRESENTATION_TIMEOUT_MS)).toBe(true);
		expect(isStillRunning(presentation, 1_001 + PRESENTATION_TIMEOUT_MS)).toBe(false);
		expect(isStillRunning(null, 0)).toBe(false);
	});

	it('keeps the timer going on the phone unless it is paused', () => {
		expect(timerElapsedMs(presentation, 3_000)).toBe(252_000);
		const paused = {
			...presentation,
			state: { ...state, timer: { elapsedMs: 5_000, paused: true } },
		};
		expect(timerElapsedMs(paused, 90_000)).toBe(5_000);
		expect(formatElapsed(252_000)).toBe('4:12');
	});
});
