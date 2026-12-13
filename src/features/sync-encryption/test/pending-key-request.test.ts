import { beforeEach, describe, expect, it, vi } from 'vitest';
import { checkSyncKeyRequest, currentSyncKeyRequest } from '../lib/ask-for-sync-key';
import { createKeyRequestSecret } from '../lib/key-transfer';
import { takeKeyRequestAnswer } from '../lib/sync-encryption-api';
import { useSyncEncryptionStore } from '../sync-encryption-store';

vi.mock('expo-device', () => ({ brand: 'vivo', modelName: 'Y03' }));
vi.mock('../lib/sync-key-storage', () => ({ saveSyncKey: vi.fn() }));
vi.mock('../lib/sync-encryption-api', () => ({
	createKeyRequest: vi.fn(),
	fetchAccountKeyId: vi.fn(),
	takeKeyRequestAnswer: vi.fn(),
}));

function waitOn(id: string, expiresAt = Date.now() + 60_000) {
	useSyncEncryptionStore.getState().setPendingRequest({
		id,
		secret: createKeyRequestSecret(),
		pairingCode: '123456',
		expiresAt,
	});
}

describe('the key request this phone waits on', () => {
	beforeEach(() => useSyncEncryptionStore.setState({ pendingRequest: null }));

	it('is shown again while it has not expired', () => {
		waitOn('request-1');
		expect(currentSyncKeyRequest()?.pairingCode).toBe('123456');
	});

	it('is not shown again once it has expired', () => {
		waitOn('request-1', Date.now() - 1);
		expect(currentSyncKeyRequest()).toBeNull();
	});

	it('stays in place when an answer for an older request arrives', async () => {
		waitOn('old');
		vi.mocked(takeKeyRequestAnswer).mockImplementationOnce(async () => {
			waitOn('new');
			return { status: 'denied', sealedKey: null };
		});
		expect(await checkSyncKeyRequest('token')).toBe('denied');
		expect(useSyncEncryptionStore.getState().pendingRequest?.id).toBe('new');
	});
});
