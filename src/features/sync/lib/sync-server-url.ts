/**
 * The WebSocket URL for a user's sync room on the Mexboard server.
 * Uses EXPO_PUBLIC_WEBSOCKET_URL when set, otherwise the auth server's URL with a ws(s) scheme.
 */
export function getSyncServerUrl(userId: string): string {
	const baseUrl =
		process.env.EXPO_PUBLIC_WEBSOCKET_URL ??
		process.env.EXPO_PUBLIC_BETTER_AUTH_URL?.replace(/^http/, 'ws');

	if (!baseUrl) {
		throw new Error('Set EXPO_PUBLIC_WEBSOCKET_URL or EXPO_PUBLIC_BETTER_AUTH_URL');
	}

	return `${baseUrl.replace(/\/$/, '')}/ws/${encodeURIComponent(userId)}`;
}
