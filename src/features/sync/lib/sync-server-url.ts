import { getServerUrl } from '@/lib/server-url';

/**
 * The WebSocket URL of the user's sync room. The server picks the room from the session.
 * Uses EXPO_PUBLIC_WEBSOCKET_URL when set, otherwise the server URL with a ws(s) scheme.
 */
export function getSyncServerUrl(deviceId: string): string {
	const baseUrl = process.env.EXPO_PUBLIC_WEBSOCKET_URL ?? getServerUrl().replace(/^http/, 'ws');
	const query = new URLSearchParams({ deviceId, protocol: 'json' });
	return `${baseUrl.replace(/\/$/, '')}/ws?${query}`;
}
