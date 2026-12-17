import { describe, expect, it } from 'vitest';
import { describeLastSeen } from '../lib/describe-last-seen';

const NOW = Date.UTC(2026, 11, 17, 12, 0);
const MINUTE_MS = 60_000;

describe('describeLastSeen', () => {
	it('says just now for the last minute', () => {
		expect(describeLastSeen(NOW - 30_000, NOW)).toBe('Seen just now');
	});

	it('counts minutes, hours, days and weeks', () => {
		expect(describeLastSeen(NOW - 5 * MINUTE_MS, NOW)).toBe('Seen 5 min ago');
		expect(describeLastSeen(NOW - 60 * MINUTE_MS, NOW)).toBe('Seen 1 hour ago');
		expect(describeLastSeen(NOW - 3 * 60 * MINUTE_MS, NOW)).toBe('Seen 3 hours ago');
		expect(describeLastSeen(NOW - 2 * 24 * 60 * MINUTE_MS, NOW)).toBe('Seen 2 days ago');
		expect(describeLastSeen(NOW - 14 * 24 * 60 * MINUTE_MS, NOW)).toBe('Seen 2 weeks ago');
	});

	it('gives a date after five weeks', () => {
		expect(describeLastSeen(NOW - 60 * 24 * 60 * MINUTE_MS, NOW)).toMatch(/^Seen \D*\d/);
	});

	it('treats a time slightly in the future as just now', () => {
		expect(describeLastSeen(NOW + 5_000, NOW)).toBe('Seen just now');
	});
});
