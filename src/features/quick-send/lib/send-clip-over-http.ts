import { loadSessionToken } from '@/features/auth/lib/load-session-token';
import { getDeviceId } from '@/features/devices/lib/device-id';
import { MAX_CLIP_CONTENT_LENGTH, type OutgoingClip } from '@/features/sync/lib/sync-protocol';
import { prepareOutgoingClip } from '@/features/sync-encryption/lib/encrypt-synced-clips';
import { restoreSyncEncryption } from '@/features/sync-encryption/lib/restore-sync-encryption';
import { SyncEncryptionError } from '@/features/sync-encryption/lib/sync-encryption-error';
import { getServerUrl } from '@/lib/server-url';

export type SendOutcome =
	| 'sent'
	| 'signed-out'
	/** This phone has no usable key yet, such as while it waits for approval. */
	| 'encryption-not-ready'
	| 'too-long'
	/** The server refused the clip, such as one sealed with an old key. */
	| 'refused'
	| 'offline';

/**
 * Sends text to all of the user's other devices with one HTTP request, for
 * quick actions that run while the app and its sync socket are closed.
 */
export async function sendClipOverHttp(text: string): Promise<SendOutcome> {
	if (text.length > MAX_CLIP_CONTENT_LENGTH) return 'too-long';
	try {
		const sessionToken = await loadSessionToken();
		if (!sessionToken) return 'signed-out';

		await restoreSyncEncryption(sessionToken);
		const outgoing = prepareOutgoingClip(text);
		if (!outgoing) return 'encryption-not-ready';

		const response = await postClip(sessionToken, outgoing);
		if (response.status === 401) return 'signed-out';
		return response.ok ? 'sent' : 'refused';
	} catch (error) {
		if (error instanceof SyncEncryptionError && error.failure === 'clip-too-long') {
			return 'too-long';
		}
		console.warn('Sending the clipboard failed', error);
		return 'offline';
	}
}

async function postClip(sessionToken: string, clip: OutgoingClip): Promise<Response> {
	return fetch(`${getServerUrl()}/api/clips`, {
		method: 'POST',
		headers: {
			Authorization: `Bearer ${sessionToken}`,
			'Content-Type': 'application/json',
			'X-Mexboard-Device-Id': await getDeviceId(),
		},
		body: JSON.stringify(clip),
	});
}
