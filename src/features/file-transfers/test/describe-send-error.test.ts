import { describe, expect, it } from 'vitest';
import { describeSendError } from '../lib/describe-send-error';
import { FileTransferError, SERVER_UNREACHABLE, UNNAMED_REASON } from '../lib/file-transfer-error';

describe('describeSendError', () => {
	it('blames the connection only when no answer came', () => {
		const message = describeSendError(new FileTransferError(SERVER_UNREACHABLE, 0));
		expect(message).toContain('Check the connection');
	});

	it('names the status when the server gives no reason', () => {
		const message = describeSendError(new FileTransferError(UNNAMED_REASON, 404));
		expect(message).toContain('error 404');
		expect(message).not.toContain('connection');
	});

	it('explains a reason the server names', () => {
		const message = describeSendError(new FileTransferError('incomplete', 409));
		expect(message).toBe("The server didn't get every part of the files. Try again.");
	});

	it.each([
		['file-too-large', 'larger than your plan allows'],
		['monthly-limit', 'starts again on the 1st'],
		['over-limit', 'no room for more waiting files'],
	])('says which plan limit %s is', (reason, explanation) => {
		expect(describeSendError(new FileTransferError(reason, 413))).toContain(explanation);
	});

	it('passes on what went wrong on the phone', () => {
		const message = describeSendError(new Error('Unable to read the file'));
		expect(message).toContain('Unable to read the file');
		expect(message).not.toContain('connection');
	});
});
