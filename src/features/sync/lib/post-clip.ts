import { getDeviceId } from '@/features/devices/lib/device-id';
import { getServerUrl } from '@/lib/server-url';
import { DAILY_LIMIT_REASON } from './describe-clip-rejection';
import type { OutgoingClip } from './sync-protocol';

export type PostClipOutcome = 'sent' | 'signed-out' | 'refused' | 'daily-limit' | 'offline';

async function readRefusalReason(response: Response): Promise<unknown> {
	const body: unknown = await response.json().catch(() => null);
	return typeof body === 'object' && body !== null && 'reason' in body ? body.reason : null;
}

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
		if (response.ok) return 'sent';
		return (await readRefusalReason(response)) === DAILY_LIMIT_REASON ? 'daily-limit' : 'refused';
	} catch (error) {
		console.warn('Posting a clip failed', error);
		return 'offline';
	}
}
