import { Directory, File, Paths } from 'expo-file-system';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getSignedInAccountId } from '@/features/auth/lib/get-signed-in-account-id';
import type { IncomingTransfer } from '../file-transfer-store';
import {
	deleteReceivedFilesOf,
	loadReceivedTransfers,
	saveTransferDetails,
	transferFolder,
} from '../lib/received-files-folder';

vi.mock('@/features/auth/lib/get-signed-in-account-id', () => ({ getSignedInAccountId: vi.fn() }));

const receivedPhoto: IncomingTransfer = {
	id: 'transfer-1',
	fromDeviceId: 'laptop',
	files: [{ name: 'photo.jpg', size: 3, mimeType: 'image/jpeg', key: 'secret' }],
	totalBytes: 3,
	receivedBytes: 3,
	sentAt: Date.now(),
	expiresAt: Date.now(),
	status: 'received',
	savedUris: ['photo.jpg'],
	receivedAt: Date.now(),
};

function signInAs(accountId: string) {
	vi.mocked(getSignedInAccountId).mockReturnValue(accountId);
}

const listedIds = (accountId: string) => loadReceivedTransfers(accountId).map(({ id }) => id);

describe('whose received files are listed', () => {
	afterEach(() => new Directory(Paths.document, 'received').delete());

	it('shows files only to the account that received them', () => {
		signInAs('sok');
		saveTransferDetails(receivedPhoto);
		expect(listedIds('dara')).toEqual([]);
		expect(listedIds('sok')).toEqual(['transfer-1']);
	});

	it('gives files from an older version of the app to the first account that loads them', () => {
		const details = new File(transferFolder(receivedPhoto.id), 'transfer.json');
		details.write(JSON.stringify(receivedPhoto));
		signInAs('sok');
		expect(listedIds('sok')).toEqual(['transfer-1']);
		expect(listedIds('dara')).toEqual([]);
	});

	it("deletes one account's files and keeps the others", () => {
		signInAs('sok');
		saveTransferDetails(receivedPhoto);
		signInAs('dara');
		saveTransferDetails({ ...receivedPhoto, id: 'transfer-2' });
		deleteReceivedFilesOf('sok');
		expect(listedIds('sok')).toEqual([]);
		expect(listedIds('dara')).toEqual(['transfer-2']);
	});
});
