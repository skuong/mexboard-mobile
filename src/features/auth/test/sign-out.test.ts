import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Session } from '@/features/auth/lib/auth-client';
import { signOut } from '@/features/auth/lib/sign-out';

const { endSession, removeUserDevice, deleteAccountClips, deleteReceivedFilesOf } = vi.hoisted(
	() => ({
		endSession: vi.fn(),
		removeUserDevice: vi.fn(),
		deleteAccountClips: vi.fn(),
		deleteReceivedFilesOf: vi.fn(),
	}),
);
vi.mock('@/features/auth/lib/auth-client', () => ({ authClient: { signOut: endSession } }));
vi.mock('@/features/devices/lib/remove-user-device', () => ({ removeUserDevice }));
vi.mock('@/features/devices/lib/device-id', () => ({ getDeviceId: async () => 'phone-1' }));
vi.mock('@/features/clipboard/lib/clip-database', () => ({ deleteAccountClips }));
vi.mock('@/features/file-transfers/lib/received-files-folder', () => ({ deleteReceivedFilesOf }));

const session = { session: { token: 'session-token' }, user: { id: 'sok' } } as Session;

describe('signing out', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.useFakeTimers();
		vi.spyOn(console, 'warn').mockImplementation(() => undefined);
		endSession.mockResolvedValue({});
		removeUserDevice.mockResolvedValue(undefined);
	});
	afterEach(() => vi.useRealTimers());

	it('takes the phone off the account while its session still works, and keeps its clips', async () => {
		await signOut(session, 'hide');
		expect(removeUserDevice).toHaveBeenCalledWith('session-token', 'phone-1');
		expect(removeUserDevice).toHaveBeenCalledBefore(endSession);
		expect(deleteAccountClips).not.toHaveBeenCalled();
		expect(deleteReceivedFilesOf).not.toHaveBeenCalled();
	});

	it("deletes the account's clips and files when asked to", async () => {
		await signOut(session, 'delete');
		expect(deleteAccountClips).toHaveBeenCalledWith('sok');
		expect(deleteReceivedFilesOf).toHaveBeenCalledWith('sok');
	});

	it('works offline, deleting included', async () => {
		removeUserDevice.mockRejectedValue(new Error('offline'));
		endSession.mockRejectedValue(new Error('offline'));
		await signOut(session, 'delete');
		expect(endSession).toHaveBeenCalled();
		expect(deleteAccountClips).toHaveBeenCalledWith('sok');
	});

	it("doesn't wait long for a server that never answers", async () => {
		removeUserDevice.mockReturnValue(new Promise(() => undefined));
		const signedOut = signOut(session, 'hide');
		await vi.advanceTimersByTimeAsync(3_000);
		await signedOut;
		expect(endSession).toHaveBeenCalled();
	});
});
