import type { SyncEncryptionStatus } from '@/features/sync-encryption/hooks/use-sync-encryption-status';

/** What has to be fixed before any file can be sent. */
export type FileSendBlock = 'offline' | 'encryption-off' | 'needs-approval' | 'no-other-device';

type PhoneState = {
	isOffline: boolean;
	encryption: SyncEncryptionStatus['state'];
	/** False until the list of devices has loaded. */
	hasNoOtherDevice: boolean;
};

/**
 * The first thing that stops files from being sent, checked before the user
 * picks any. What isn't known yet doesn't stop them.
 */
export function findFileSendBlock(phone: PhoneState): FileSendBlock | null {
	if (phone.isOffline) return 'offline';
	switch (phone.encryption) {
		case 'off':
		case 'turned-off-elsewhere':
			return 'encryption-off';
		case 'needs-approval':
		case 'check-security-code':
			return 'needs-approval';
		default:
			return phone.hasNoOtherDevice ? 'no-other-device' : null;
	}
}
