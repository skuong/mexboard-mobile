const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;
const WEEK_MS = 7 * DAY_MS;

function countOf(amount: number, unit: string): string {
	return `${amount} ${unit}${amount === 1 ? '' : 's'}`;
}

/** "Seen just now", "Seen 5 min ago", "Seen 2 hours ago", "Seen 3 days ago", then a date. */
export function describeLastSeen(lastSeenAt: number, now = Date.now()): string {
	const elapsed = Math.max(0, now - lastSeenAt);

	if (elapsed < MINUTE_MS) return 'Seen just now';
	if (elapsed < HOUR_MS) return `Seen ${Math.floor(elapsed / MINUTE_MS)} min ago`;
	if (elapsed < DAY_MS) return `Seen ${countOf(Math.floor(elapsed / HOUR_MS), 'hour')} ago`;
	if (elapsed < WEEK_MS) return `Seen ${countOf(Math.floor(elapsed / DAY_MS), 'day')} ago`;
	if (elapsed < 5 * WEEK_MS) return `Seen ${countOf(Math.floor(elapsed / WEEK_MS), 'week')} ago`;

	const date = new Date(lastSeenAt).toLocaleDateString(undefined, {
		month: 'short',
		day: 'numeric',
	});
	return `Seen ${date}`;
}
