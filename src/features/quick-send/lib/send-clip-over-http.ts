import { loadSessionToken } from '@/features/auth/lib/load-session-token';
import type { SendOutcome } from '@/features/send/lib/send-outcome';
import { postClip } from '@/features/sync/lib/post-clip';
import { MAX_CLIP_CONTENT_LENGTH } from '@/features/sync/lib/sync-protocol';
import { prepareOutgoingClip } from '@/features/sync-encryption/lib/encrypt-synced-clips';
import { restoreSyncEncryption } from '@/features/sync-encryption/lib/restore-sync-encryption';
import { SyncEncryptionError } from '@/features/sync-encryption/lib/sync-encryption-error';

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

		return await postClip(sessionToken, outgoing);
	} catch (error) {
		if (error instanceof SyncEncryptionError && error.failure === 'clip-too-long') {
			return 'too-long';
		}
		console.warn('Sending the clipboard failed', error);
		return 'offline';
	}
}
