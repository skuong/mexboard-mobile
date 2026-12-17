import { beforeEach, describe, expect, it, vi } from 'vitest';
import { confirmApprovedSyncKey, rejectApprovedSyncKey } from '../lib/confirm-approved-sync-key';
import { prepareOutgoingClip } from '../lib/encrypt-synced-clips';
import { generateSyncKey, getKeyId } from '../lib/sync-key';
import { saveSyncKey } from '../lib/sync-key-storage';
import { useSyncEncryptionStore } from '../sync-encryption-store';

vi.mock('../lib/sync-key-storage', () => ({ saveSyncKey: vi.fn(async () => {}) }));

function approvedWithNewKey() {
	const key = generateSyncKey();
	useSyncEncryptionStore.setState({
		localKey: null,
		unconfirmedKey: key,
		turnedOffHere: false,
		account: { state: 'on', keyId: getKeyId(key) },
	});
	return key;
}

describe('a key another device approved this phone with', () => {
	beforeEach(() => vi.mocked(saveSyncKey).mockClear());

	it('is not used until the user confirms its security code', async () => {
		const key = approvedWithNewKey();
		expect(prepareOutgoingClip('hello')).toBeNull();

		await confirmApprovedSyncKey();
		expect(saveSyncKey).toHaveBeenCalledWith(key);
		expect(prepareOutgoingClip('hello')?.encrypted).toBe(true);
	});

	it('is dropped, not saved, when the codes are different', () => {
		approvedWithNewKey();
		rejectApprovedSyncKey();
		expect(useSyncEncryptionStore.getState().unconfirmedKey).toBeNull();
		expect(saveSyncKey).not.toHaveBeenCalled();
	});

	it('cannot be confirmed once the account moved to another key', async () => {
		approvedWithNewKey();
		useSyncEncryptionStore.setState({ account: { state: 'on', keyId: 'another-key-id-0000000' } });
		await expect(confirmApprovedSyncKey()).rejects.toThrow();
		expect(saveSyncKey).not.toHaveBeenCalled();
	});
});
