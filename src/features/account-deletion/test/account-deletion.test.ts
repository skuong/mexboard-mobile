import { beforeEach, describe, expect, it, vi } from 'vitest';
import { deleteAccountOnServer } from '@/features/account-deletion/lib/account-deletion-api';
import { describeDeletionError } from '@/features/account-deletion/lib/describe-deletion-error';
import { leaveAccountDeletedElsewhere } from '@/features/account-deletion/lib/leave-account-deleted-elsewhere';
import { leaveDeletedAccount } from '@/features/account-deletion/lib/leave-deleted-account';
import { useClipStore } from '@/features/clipboard/clip-store';
import { openClipDatabase } from '@/features/clipboard/lib/open-clip-database';

const { endSession, deleteReceivedFilesOf, alert } = vi.hoisted(() => ({
	endSession: vi.fn(async () => ({})),
	deleteReceivedFilesOf: vi.fn(),
	alert: vi.fn(),
}));
vi.mock('react-native', () => ({ Alert: { alert } }));
vi.mock('@/features/auth/lib/auth-client', () => ({ authClient: { signOut: endSession } }));
vi.mock('@/features/auth/lib/get-signed-in-account-id', () => ({
	getSignedInAccountId: () => 'sok',
}));
vi.mock('@/features/file-transfers/lib/received-files-folder', () => ({ deleteReceivedFilesOf }));
vi.mock('@/lib/server-url', () => ({ getServerUrl: () => 'https://api.example' }));

const listInbox = () => useClipStore.getState().clips.map((clip) => clip.content);

describe('deleting the account from this phone', () => {
	beforeEach(async () => {
		vi.clearAllMocks();
		const database = await openClipDatabase();
		await database.runAsync('DELETE FROM clips');
		await useClipStore.getState().loadHistory('sok');
		await useClipStore.getState().addSentClip('sent to my laptop');
	});

	it('keeps the clips in the signed-out Inbox', async () => {
		await leaveDeletedAccount('sok', 'keep');
		expect(endSession).toHaveBeenCalled();
		expect(listInbox()).toEqual(['sent to my laptop']);
	});

	it('deletes the clips when asked to, and received files either way', async () => {
		await leaveDeletedAccount('sok', 'delete');
		expect(listInbox()).toEqual([]);
		expect(deleteReceivedFilesOf).toHaveBeenCalledWith('sok');
	});

	it('signs out, keeps the clips and says why when it was deleted elsewhere', async () => {
		await leaveAccountDeletedElsewhere();
		expect(listInbox()).toEqual(['sent to my laptop']);
		expect(alert).toHaveBeenCalledWith('Your account was deleted', expect.any(String));
	});
});

describe('what went wrong', () => {
	it("shows the server's own words", async () => {
		const reply = Response.json({ error: 'That code is wrong.' }, { status: 400 });
		vi.stubGlobal(
			'fetch',
			vi.fn(async () => reply),
		);
		const error = await deleteAccountOnServer('token', '000000').catch((reason) => reason);
		expect(describeDeletionError(error)).toBe('That code is wrong.');
	});

	it('says to check the connection when the server was never reached', () => {
		const error = new TypeError('Network request failed');
		expect(describeDeletionError(error)).toContain('Check your connection');
	});
});
