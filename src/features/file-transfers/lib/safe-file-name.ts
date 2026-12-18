const MAX_NAME_LENGTH = 120;

/**
 * A name that is safe to save a received file under: no folders, no hidden or
 * reserved names, not too long. The name came from another of the user's
 * devices, but a file name must never be able to reach outside its folder.
 */
export function safeFileName(name: string): string {
	const cleaned = name
		.replace(/[/\\:*?"<>|\p{Cc}]/gu, '_')
		.replace(/^[.\s]+/, '')
		.trim()
		.slice(-MAX_NAME_LENGTH);
	return cleaned === '' ? 'file' : cleaned;
}

/** Adds " (2)", " (3)" before the extension until the name isn't taken. */
export function uniqueFileName(name: string, isTaken: (name: string) => boolean): string {
	if (!isTaken(name)) return name;
	const dot = name.lastIndexOf('.');
	const stem = dot > 0 ? name.slice(0, dot) : name;
	const extension = dot > 0 ? name.slice(dot) : '';
	for (let copy = 2; ; copy++) {
		const candidate = `${stem} (${copy})${extension}`;
		if (!isTaken(candidate)) return candidate;
	}
}
