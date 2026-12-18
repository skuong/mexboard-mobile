/**
 * Why a transfer stopped: the `reason` the server named, or one of the
 * phone's own below. `status` is the server's HTTP status, 0 when no answer
 * came.
 */
export class FileTransferError extends Error {
	constructor(
		readonly reason: string,
		readonly status: number,
		options?: { cause?: unknown },
	) {
		super(`File transfer failed with ${status}: ${reason}`, options);
		this.name = 'FileTransferError';
	}
}

/** The request never got an answer, such as when the phone is offline. */
export const SERVER_UNREACHABLE = 'unreachable';

/** The server answered with an error but named no reason. */
export const UNNAMED_REASON = 'unknown';
