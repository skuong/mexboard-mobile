import { FileTransferError } from './file-transfer-api';

/** What to tell the user when the server turns a transfer down. */
export function describeSendError(error: unknown): string {
	if (!(error instanceof FileTransferError)) {
		return 'The files could not be sent. Check the connection and try again.';
	}
	switch (error.reason) {
		case 'encryption-required':
			return 'Files can only be sent with encryption on. Turn it on in Settings.';
		case 'wrong-key':
			return 'This phone has an old encryption key. Get the new one in Settings.';
		case 'over-limit':
			return 'Too many files are waiting to be downloaded. Try again once they are.';
		case 'invalid-recipients':
			return 'One of the chosen devices can no longer receive files.';
		default:
			return 'The files could not be sent. Try again.';
	}
}
