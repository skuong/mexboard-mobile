import { FileTransferError, SERVER_UNREACHABLE } from './file-transfer-error';

/** What a reason, the server's or the phone's own, means to the user. */
const REASONS: Record<string, string> = {
	'encryption-required': 'Files can only be sent with encryption on. Turn it on in Settings.',
	'wrong-key': 'This phone has an old encryption key. Get the new one in Settings.',
	'over-limit': 'Your plan has no room for more waiting files. Try again once some are downloaded.',
	'file-too-large': 'A file is larger than your plan allows. See Usage in Settings.',
	'monthly-limit':
		"You've used this month's file sending. It starts again on the 1st. See Usage in Settings.",
	'invalid-recipients': 'One of the chosen devices can no longer receive files.',
	'stopped-by-android': 'Android stopped sending before it finished. Try again.',
	'file-missing': 'One of the files is no longer on this phone. Remove it, then try again.',
	'phone-problem': 'Something went wrong on this phone while sending. Try again.',
	incomplete: "The server didn't get every part of the files. Try again.",
};

/**
 * What to tell the user when sending files fails. Only a request that got no
 * answer is a connection problem; every other failure says what happened, so
 * it can be fixed.
 */
export function describeSendError(error: unknown): string {
	if (!(error instanceof FileTransferError)) {
		const detail = error instanceof Error ? error.message : String(error);
		return `Something went wrong on this phone while sending: ${detail}`;
	}
	if (error.reason === SERVER_UNREACHABLE) {
		return "Couldn't reach the Mexboard server. Check the connection and try again.";
	}
	return (
		REASONS[error.reason] ?? `The server turned the files down (error ${error.status}). Try again.`
	);
}
