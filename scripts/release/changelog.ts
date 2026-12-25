/** Puts a release's notes above the older ones. */
export function addToChangelog(changelog: string, releaseNotes: string): string {
	return changelog.trim() ? `${releaseNotes}\n\n${changelog.trimStart()}` : `${releaseNotes}\n`;
}
