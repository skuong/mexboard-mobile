import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Session } from '@/features/auth/lib/auth-client';
import { signOut } from '@/features/auth/lib/sign-out';
import { useClipStore } from '@/features/clipboard/clip-store';
import { openClipDatabase } from '@/features/clipboard/lib/open-clip-database';

const { endSession, removeUserDevice, deleteReceivedFilesOf } = vi.hoisted(() => ({
	endSession: vi.fn(),
	removeUserDevice: vi.fn(),
	deleteReceivedFilesOf: vi.fn(),
}));
vi.mock('@/features/auth/lib/auth-client', () => ({ authClient: { signOut: endSession } }));
vi.mock('@/features/devices/lib/remove-user-device', () => ({ removeUserDevice }));
vi.mock('@/features/devices/lib/device-id', () => ({ getDeviceId: async () => 'phone-1' }));
vi.mock('@/features/file-transfers/lib/received-files-folder', () => ({ deleteReceivedFilesOf }));

const session = { session: { token: 'session-token' }, user: { id: 'sok' } } as Session;

const showClipsFor = (accountId: string | null) => useClipStore.getState().loadHistory(accountId);
const listedContents = () =>
	useClipStore
		.getState()
		.clips.map((clip) => clip.content)
		.toSorted();

async function receiveClipFromLaptop() {
	await useClipStore.getState().addReceivedClip({
		id: 'server-clip',
		content: 'from my laptop',
		encrypted: false,
		fromDeviceId: 'laptop',
		createdAt: 1,
	});
}

describe('signing out', () => {
	beforeEach(async () => {
		vi.clearAllMocks();
		vi.spyOn(console, 'warn').mockImplementation(() => undefined);
		endSession.mockResolvedValue({});
		removeUserDevice.mockResolvedValue(undefined);

		const database = await openClipDatabase();
		await database.runAsync('DELETE FROM clips');
		await showClipsFor(null);
		await useClipStore.getState().addSavedClip('saved signed out');
		await showClipsFor('sok');
		await receiveClipFromLaptop();
		await useClipStore.getState().setPinned('server-clip', true);
	});
	afterEach(() => vi.useRealTimers());

	it('takes the phone off the account while its session still works', async () => {
		await signOut(session, 'keep');
		expect(removeUserDevice).toHaveBeenCalledWith('session-token', 'phone-1');
		expect(removeUserDevice).toHaveBeenCalledBefore(endSession);
	});

	it("keeps the account's clips in the signed-out Inbox, with their pins and senders", async () => {
		await signOut(session, 'keep');
		expect(listedContents()).toEqual(['from my laptop', 'saved signed out']);
		expect(useClipStore.getState().clips).toContainEqual(
			expect.objectContaining({
				content: 'from my laptop',
				isPinned: true,
				fromDeviceId: 'laptop',
				accountId: null,
			}),
		);
		expect(deleteReceivedFilesOf).not.toHaveBeenCalled();
	});

	it('lists kept clips once after the same account signs in again', async () => {
		await signOut(session, 'keep');
		await showClipsFor('sok');
		await receiveClipFromLaptop();
		expect(listedContents()).toEqual(['from my laptop', 'saved signed out']);
	});

	it("leaves another account's hidden clips hidden", async () => {
		await showClipsFor('dara');
		await useClipStore.getState().addSentClip("dara's clip");
		await showClipsFor('sok');
		await signOut(session, 'keep');
		expect(listedContents()).not.toContain("dara's clip");
		await showClipsFor('dara');
		expect(listedContents()).toContain("dara's clip");
	});

	it('deletes every clip in the Inbox and the received files when asked to', async () => {
		await signOut(session, 'delete');
		expect(listedContents()).toEqual([]);
		await showClipsFor('sok');
		expect(listedContents()).toEqual([]);
		expect(deleteReceivedFilesOf).toHaveBeenCalledWith('sok');
	});

	it('works offline, deleting included', async () => {
		removeUserDevice.mockRejectedValue(new Error('offline'));
		endSession.mockRejectedValue(new Error('offline'));
		await signOut(session, 'delete');
		expect(endSession).toHaveBeenCalled();
		expect(listedContents()).toEqual([]);
	});

	it("doesn't wait long for a server that never answers", async () => {
		vi.useFakeTimers();
		removeUserDevice.mockReturnValue(new Promise(() => undefined));
		const signedOut = signOut(session, 'keep');
		await vi.advanceTimersByTimeAsync(3_000);
		await signedOut;
		expect(endSession).toHaveBeenCalled();
	});
});
