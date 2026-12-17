import { getSecurityCode } from '../lib/security-code';
import {
	getUnconfirmedSyncKey,
	getUsableSyncKey,
	useSyncEncryptionStore,
} from '../sync-encryption-store';

/** What the screens show about encryption, the same states as the desktop app. */
export type SyncEncryptionStatus =
	| { state: 'unknown' }
	/** The user turned encryption off on this phone. */
	| { state: 'off' }
	/** The server says it is off, but not because of a choice made here: nothing syncs until the user agrees. */
	| { state: 'turned-off-elsewhere' }
	| { state: 'on'; securityCode: string }
	/** The account is encrypted but this phone has no key yet. */
	| { state: 'needs-approval' }
	/** Another device approved this phone; its key is used once the user checks this code. */
	| { state: 'check-security-code'; securityCode: string };

export function useSyncEncryptionStatus(): SyncEncryptionStatus {
	const account = useSyncEncryptionStore((state) => state.account);
	const turnedOffHere = useSyncEncryptionStore((state) => state.turnedOffHere);
	// Read so the status updates when either key changes.
	useSyncEncryptionStore((state) => state.localKey);
	useSyncEncryptionStore((state) => state.unconfirmedKey);
	if (account.state === 'unknown') return account;
	if (account.state === 'off') return turnedOffHere ? account : { state: 'turned-off-elsewhere' };
	const securityCode = getSecurityCode(account.keyId);
	if (getUsableSyncKey()) return { state: 'on', securityCode };
	if (getUnconfirmedSyncKey()) return { state: 'check-security-code', securityCode };
	return { state: 'needs-approval' };
}
