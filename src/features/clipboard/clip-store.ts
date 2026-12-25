import { create } from 'zustand';
import type { Clip } from '@/features/clipboard/clip';
import {
	claimClipsOfUnknownAccount,
	deleteClip,
	deleteVisibleClips,
	loadClipHistory,
	saveClip,
	setClipPinned,
} from '@/features/clipboard/lib/clip-database';
import { createLocalClip, createReceivedClip } from '@/features/clipboard/lib/create-clip';
import { addClipToTop, insertClipByTime } from '@/features/clipboard/lib/place-clip-in-history';
import type { SyncedClip } from '@/features/sync/lib/sync-protocol';

type ClipState = {
	/** Newest first: the account's clips and the ones added signed out. */
	clips: Clip[];
	/** The signed-in account the clips are listed for, or null while signed out. */
	accountId: string | null;
	/** The clip this app most recently put on the system clipboard. */
	lastCopiedClipId: string | null;
	/** False until saved clips are read, so sync doesn't mistake old clips for new ones. */
	isHistoryLoaded: boolean;
	/** Lists the clips an account can see, or someone signed out for null. */
	loadHistory: (accountId: string | null) => Promise<void>;
	/** Saves a clip from another device. One that's already saved is returned as is. */
	addReceivedClip: (syncedClip: SyncedClip) => Promise<Clip>;
	/** Saves a clip this phone sent. */
	addSentClip: (content: string) => Promise<Clip>;
	/** Saves a clip on this phone without sending it anywhere. */
	addSavedClip: (content: string) => Promise<Clip>;
	setPinned: (id: string, isPinned: boolean) => Promise<void>;
	removeClip: (id: string) => Promise<void>;
	/** Saves a deleted clip again, in its old place. */
	restoreClip: (clip: Clip) => Promise<void>;
	/** Deletes the listed clips. Those of other accounts stay. */
	clearHistory: () => Promise<void>;
	markCopied: (id: string) => void;
};

export const useClipStore = create<ClipState>()((set, get) => {
	const addClip = async (newClip: Clip) => {
		const { clips, addedClip } = addClipToTop(get().clips, newClip);
		set({ clips });
		await saveClip(addedClip, get().accountId);
		return addedClip;
	};

	return {
		clips: [],
		accountId: null,
		lastCopiedClipId: null,
		isHistoryLoaded: false,

		loadHistory: async (accountId) => {
			set((state) => ({
				clips: state.clips.filter((clip) => clip.accountId === null),
				accountId,
				isHistoryLoaded: false,
			}));
			if (accountId) await claimClipsOfUnknownAccount(accountId);
			const clips = await loadClipHistory(accountId);
			// Someone may have signed in or out while these were read.
			if (get().accountId === accountId) set({ clips, isHistoryLoaded: true });
		},

		addReceivedClip: async (syncedClip) => {
			const alreadySaved = get().clips.find((existing) => existing.id === syncedClip.id);
			return alreadySaved ?? addClip(createReceivedClip(syncedClip, get().accountId));
		},

		addSentClip: (content) => addClip(createLocalClip(content, 'sent', get().accountId)),

		addSavedClip: (content) => addClip(createLocalClip(content, 'saved', get().accountId)),

		setPinned: async (id, isPinned) => {
			set((state) => ({
				clips: state.clips.map((clip) => (clip.id === id ? { ...clip, isPinned } : clip)),
			}));
			await setClipPinned(id, isPinned);
		},

		removeClip: async (id) => {
			set((state) => ({ clips: state.clips.filter((clip) => clip.id !== id) }));
			await deleteClip(id);
		},

		restoreClip: async (clip) => {
			set((state) => ({ clips: insertClipByTime(state.clips, clip) }));
			await saveClip(clip, get().accountId);
		},

		clearHistory: async () => {
			set({ clips: [], lastCopiedClipId: null });
			await deleteVisibleClips(get().accountId);
		},

		markCopied: (id) => set({ lastCopiedClipId: id }),
	};
});
