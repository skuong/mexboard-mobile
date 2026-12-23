import { MAX_CLIP_CONTENT_LENGTH } from '@/features/sync/lib/sync-protocol';
import type { SendOutcome } from './send-outcome';

type SendProblem = Exclude<SendOutcome, 'sent'>;

/** Why text from the Send sheet didn't go, shown under its Send button. */
export function describeSendProblem(problem: SendProblem): string {
	switch (problem) {
		case 'offline':
			return "Couldn't reach Mexboard. Check your connection and try again.";
		case 'signed-out':
			return 'Your session ended. Sign in again to send.';
		case 'encryption-not-ready':
			return "Encryption isn't set up on this phone yet. Check Devices.";
		case 'too-long':
			return `Too long to send. Clips can be up to ${MAX_CLIP_CONTENT_LENGTH.toLocaleString()} characters.`;
		case 'refused':
			return 'Mexboard refused it, such as when another device reset the Encryption key.';
	}
}
