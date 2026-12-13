/**
 * The first 16 characters of the key id in groups of four, such as
 * `JSBz · oTuK · 6TP0 · tbsA`. Matches what the desktop app shows.
 */
export function getSecurityCode(keyId: string): string {
	return (keyId.slice(0, 16).match(/.{1,4}/g) ?? []).join(' · ');
}
