import { getSecurityCode } from '../lib/security-code';
import { getUsableSyncKey, useSyncEncryptionStore } from '../sync-encryption-store';

/** What the screens show about encryption, the same states as the desktop app. */
export type SyncEncryptionStatus =
	| { state: 'unknown' }
	| { state: 'off' }
	| { state: 'on'; securityCode: string }
	/** The account is encrypted but this phone has no key yet. */
	| { state: 'needs-approval' };

export function useSyncEncryptionStatus(): SyncEncryptionStatus {
	const account = useSyncEncryptionStore((state) => state.account);
	// Read so the status updates when the key changes.
	useSyncEncryptionStore((state) => state.localKey);
	if (account.state !== 'on') return account;
	return getUsableSyncKey()
		? { state: 'on', securityCode: getSecurityCode(account.keyId) }
		: { state: 'needs-approval' };
}
