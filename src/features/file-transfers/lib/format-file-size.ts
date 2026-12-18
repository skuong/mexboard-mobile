const UNITS = ['KB', 'MB', 'GB'];

/** A size as people read it: "820 KB", "4.2 MB". Uses 1000, as phones and file managers do. */
export function formatFileSize(bytes: number): string {
	if (bytes < 1000) return `${bytes} B`;
	let value = bytes / 1000;
	let unit = 0;
	while (value >= 1000 && unit < UNITS.length - 1) {
		value /= 1000;
		unit++;
	}
	const rounded = value < 10 ? value.toFixed(1) : Math.round(value).toString();
	return `${rounded.replace(/\.0$/, '')} ${UNITS[unit]}`;
}
