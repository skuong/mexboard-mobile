export type SyncEncryptionFailure =
	| 'malformed'
	| 'wrong-key'
	/** The value was changed or damaged, so it can't be opened. */
	| 'cannot-open'
	| 'clip-too-long';

export class SyncEncryptionError extends Error {
	constructor(readonly failure: SyncEncryptionFailure) {
		super(`Sync encryption failed: ${failure}`);
		this.name = 'SyncEncryptionError';
	}
}
