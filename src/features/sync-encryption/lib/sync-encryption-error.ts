export type SyncEncryptionFailure =
	/** The value is not in the expected format. */
	| 'malformed'
	/** The clip was sealed with a different sync key. */
	| 'wrong-key'
	/** The value was changed or damaged, so it can't be opened. */
	| 'cannot-open'
	/** The clip is too long to sync. */
	| 'clip-too-long';

export class SyncEncryptionError extends Error {
	constructor(readonly failure: SyncEncryptionFailure) {
		super(`Sync encryption failed: ${failure}`);
		this.name = 'SyncEncryptionError';
	}
}
