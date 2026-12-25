import { beforeEach, describe, expect, it, vi } from 'vitest';
import { postClip } from '@/features/sync/lib/post-clip';
import { MAX_CLIP_CONTENT_LENGTH } from '@/features/sync/lib/sync-protocol';
import { prepareOutgoingClip } from '@/features/sync-encryption/lib/encrypt-synced-clips';
import { sendAndSaveClip } from '../send-and-save-clip';

const { addSentClip, sendClip } = vi.hoisted(() => ({ addSentClip: vi.fn(), sendClip: vi.fn() }));
vi.mock('@/features/clipboard/clip-store', () => ({
	useClipStore: { getState: () => ({ addSentClip }) },
}));
vi.mock('@/features/sync/sync-store', () => ({ useSyncStore: { getState: () => ({ sendClip }) } }));
vi.mock('@/features/sync/lib/post-clip', () => ({ postClip: vi.fn() }));
vi.mock('@/features/sync-encryption/lib/encrypt-synced-clips', () => ({
	prepareOutgoingClip: vi.fn(),
}));

const sealedClip = { content: 'v1.key.sealed', encrypted: true };

describe('sending text', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(prepareOutgoingClip).mockReturnValue(sealedClip);
	});

	it('uses the live socket, and saves the text it sealed', async () => {
		sendClip.mockReturnValue(true);
		expect(await sendAndSaveClip('hello', [], 'session-token')).toBe('sent');
		expect(sendClip).toHaveBeenCalledWith({ ...sealedClip, toDeviceIds: undefined });
		expect(postClip).not.toHaveBeenCalled();
		expect(addSentClip).toHaveBeenCalledWith('hello');
	});

	it("goes over HTTP while the socket isn't live", async () => {
		sendClip.mockReturnValue(false);
		vi.mocked(postClip).mockResolvedValue('sent');
		expect(await sendAndSaveClip('hello', [], 'session-token')).toBe('sent');
		expect(addSentClip).toHaveBeenCalledWith('hello');
	});

	it("doesn't save text that wasn't sent", async () => {
		sendClip.mockReturnValue(false);
		vi.mocked(postClip).mockResolvedValue('offline');
		expect(await sendAndSaveClip('hello', [], 'session-token')).toBe('offline');
		expect(addSentClip).not.toHaveBeenCalled();
	});

	it("never sends text that encryption isn't ready to seal", async () => {
		vi.mocked(prepareOutgoingClip).mockReturnValue(null);
		expect(await sendAndSaveClip('hello', [], 'session-token')).toBe('encryption-not-ready');
		expect(sendClip).not.toHaveBeenCalled();
		expect(postClip).not.toHaveBeenCalled();
	});

	it('refuses text the server would drop for its length', async () => {
		const text = 'a'.repeat(MAX_CLIP_CONTENT_LENGTH + 1);
		expect(await sendAndSaveClip(text, [], 'session-token')).toBe('too-long');
		expect(sendClip).not.toHaveBeenCalled();
	});
});
