const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

/** "Just now", "4m", "2h", "3d", then a short date. */
export function formatRelativeTime(timestamp: number, now = Date.now()): string {
	const elapsed = now - timestamp;

	if (elapsed < MINUTE_MS) return 'Just now';
	if (elapsed < HOUR_MS) return `${Math.floor(elapsed / MINUTE_MS)}m`;
	if (elapsed < DAY_MS) return `${Math.floor(elapsed / HOUR_MS)}h`;
	if (elapsed < 7 * DAY_MS) return `${Math.floor(elapsed / DAY_MS)}d`;

	return new Date(timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}
