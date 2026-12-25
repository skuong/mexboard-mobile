import { beforeEach, describe, expect, it } from 'vitest';
import { useClipStore } from '@/features/clipboard/clip-store';
import { deleteAccountClips } from '@/features/clipboard/lib/clip-database';
import { openClipDatabase, UNKNOWN_ACCOUNT_ID } from '@/features/clipboard/lib/open-clip-database';
import type { SyncedClip } from '@/features/sync/lib/sync-protocol';

function receive(content: string) {
	const syncedClip: SyncedClip = {
		id: `server-${content}`,
		content,
		encrypted: false,
		fromDeviceId: 'laptop',
		createdAt: Date.now(),
	};
	return useClipStore.getState().addReceivedClip(syncedClip);
}

const save = (content: string) => useClipStore.getState().addSavedClip(content);
const showClipsFor = (accountId: string | null) => useClipStore.getState().loadHistory(accountId);
const listedContents = () => useClipStore.getState().clips.map((clip) => clip.content);

describe('whose clips are listed', () => {
	beforeEach(async () => {
		const database = await openClipDatabase();
		await database.runAsync('DELETE FROM clips');
		useClipStore.setState(useClipStore.getInitialState(), true);
		await showClipsFor(null);
	});

	it('saves clips without an account and finds them on the next start', async () => {
		await save('wifi password');
		await showClipsFor(null);
		expect(useClipStore.getState().clips).toMatchObject([
			{ content: 'wifi password', direction: 'saved', accountId: null },
		]);
	});

	it('keeps clips saved signed out when someone signs in, still marked as saved', async () => {
		await save('saved before');
		await showClipsFor('sok');
		await receive('from my laptop');
		await showClipsFor('sok');
		expect(listedContents().toSorted()).toEqual(['from my laptop', 'saved before']);
		expect(useClipStore.getState().clips).toContainEqual(
			expect.objectContaining({ content: 'saved before', direction: 'saved', accountId: null }),
		);
	});

	it("hides an account's clips after signing out, and brings them back", async () => {
		await save('saved before');
		await showClipsFor('sok');
		await receive('from my laptop');

		await showClipsFor(null);
		expect(listedContents()).toEqual(['saved before']);
		await showClipsFor('sok');
		expect(listedContents()).toContain('from my laptop');
	});

	it("never lists one account's clips to the next one", async () => {
		await showClipsFor('sok');
		await receive('from my laptop');
		await showClipsFor('dara');
		expect(listedContents()).toEqual([]);
	});

	it("doesn't touch another account's clip with the same text", async () => {
		await showClipsFor('sok');
		await receive('same text');
		await showClipsFor(null);
		await save('same text');
		await showClipsFor('sok');
		expect(listedContents()).toEqual(['same text', 'same text']);
	});

	it('keeps a clip on the phone after it was sent and the account signed out', async () => {
		await save('address');
		await showClipsFor('sok');
		await useClipStore.getState().addSentClip('address');
		await showClipsFor(null);
		expect(useClipStore.getState().clips).toMatchObject([
			{ content: 'address', direction: 'sent' },
		]);
	});

	it("clears only the listed clips, and only one account's on request", async () => {
		await showClipsFor('sok');
		await receive('from my laptop');
		await showClipsFor(null);
		await save('note');
		await useClipStore.getState().clearHistory();
		await showClipsFor('sok');
		expect(listedContents()).toEqual(['from my laptop']);

		await showClipsFor(null);
		await save('another note');
		await deleteAccountClips('sok');
		await showClipsFor('sok');
		expect(listedContents()).toEqual(['another note']);
	});

	it('gives clips from before accounts were recorded to the next account to sign in', async () => {
		await save('old clip');
		const database = await openClipDatabase();
		await database.runAsync('UPDATE clips SET account_id = ?', UNKNOWN_ACCOUNT_ID);

		await showClipsFor(null);
		expect(listedContents()).toEqual([]);
		await showClipsFor('sok');
		expect(listedContents()).toEqual(['old clip']);
		await showClipsFor('dara');
		expect(listedContents()).toEqual([]);
	});

	it('deletes the oldest clips beyond the limit without counting other accounts', async () => {
		await showClipsFor('sok');
		await receive('from my laptop');
		await showClipsFor(null);
		for (let index = 0; index < 501; index++) await save(`clip ${index}`);

		await showClipsFor(null);
		expect(listedContents()).toHaveLength(500);
		await showClipsFor('sok');
		expect(listedContents()).toContain('from my laptop');
	});
});
