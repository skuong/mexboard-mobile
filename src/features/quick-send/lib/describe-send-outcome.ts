import type { SendOutcome } from '@/features/send/lib/send-outcome';
import { MAX_CLIP_CONTENT_LENGTH } from '@/features/sync/lib/sync-protocol';

/**
 * The toast the Send clipboard tile shows. It never repeats the clip, since
 * it may be a one-time code or a password.
 */
export function describeSendOutcome(outcome: SendOutcome): string {
	switch (outcome) {
		case 'sent':
			return 'Sent your clipboard to your devices';
		case 'signed-out':
			return 'Sign in to Mexboard to send your clipboard';
		case 'encryption-not-ready':
			return 'Open Mexboard to finish setting up encryption first';
		case 'too-long':
			return `Too long to send. Clips can be up to ${MAX_CLIP_CONTENT_LENGTH.toLocaleString()} characters.`;
		case 'refused':
			return "Mexboard couldn't send it. Open the app and try again.";
		case 'offline':
			return "Couldn't reach Mexboard. Check your connection.";
	}
}
