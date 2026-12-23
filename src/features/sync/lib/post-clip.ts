import { getDeviceId } from '@/features/devices/lib/device-id';
import { getServerUrl } from '@/lib/server-url';
import type { OutgoingClip } from './sync-protocol';

export type PostClipOutcome = 'sent' | 'signed-out' | 'refused' | 'offline';

/**
 * Sends a clip with one HTTP request instead of the sync socket, so it still
 * reaches the user's devices while the socket is closed or reconnecting.
 */
export async function postClip(sessionToken: string, clip: OutgoingClip): Promise<PostClipOutcome> {
	try {
		const response = await fetch(`${getServerUrl()}/api/clips`, {
			method: 'POST',
			headers: {
				Authorization: `Bearer ${sessionToken}`,
				'Content-Type': 'application/json',
				'X-Mexboard-Device-Id': await getDeviceId(),
			},
			body: JSON.stringify(clip),
		});
		if (response.status === 401) return 'signed-out';
		return response.ok ? 'sent' : 'refused';
	} catch (error) {
		console.warn('Posting a clip failed', error);
		return 'offline';
	}
}
