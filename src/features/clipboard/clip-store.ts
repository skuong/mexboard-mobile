import { create } from 'zustand';
import type { Clip } from '@/features/clipboard/clip';
import {
	deleteAllClips,
	deleteClip,
	loadClipHistory,
	saveClip,
	setClipPinned,
} from '@/features/clipboard/lib/clip-database';
import { detectClipKind } from '@/features/clipboard/lib/detect-clip-kind';
import { addClipToTop, insertClipByTime } from '@/features/clipboard/lib/place-clip-in-history';
import type { SyncedClip } from '@/features/sync/lib/sync-protocol';
import { createRandomId } from '@/lib/create-random-id';

type ClipState = {
	/** Newest first. */
	clips: Clip[];
	/** The clip this app most recently put on the system clipboard. */
	lastCopiedClipId: string | null;
	/** False until saved clips are read, so sync doesn't mistake old clips for new ones. */
	isHistoryLoaded: boolean;
	loadHistory: () => Promise<void>;
	/** Saves a clip from another device. One that's already saved is returned as is. */
	addReceivedClip: (syncedClip: SyncedClip) => Promise<Clip>;
	/** Saves a clip this phone sent, with a local id and time. */
	addSentClip: (content: string) => Promise<Clip>;
	setPinned: (id: string, isPinned: boolean) => Promise<void>;
	removeClip: (id: string) => Promise<void>;
	/** Saves a deleted clip again, in its old place. */
	restoreClip: (clip: Clip) => Promise<void>;
	clearHistory: () => Promise<void>;
	markCopied: (id: string) => void;
};

export const useClipStore = create<ClipState>()((set, get) => {
	const addClip = async (newClip: Clip) => {
		const { clips, addedClip } = addClipToTop(get().clips, newClip);
		set({ clips });
		await saveClip(addedClip);
		return addedClip;
	};

	return {
		clips: [],
		lastCopiedClipId: null,
		isHistoryLoaded: false,

		loadHistory: async () => {
			set({ clips: await loadClipHistory(), isHistoryLoaded: true });
		},

		addReceivedClip: async (syncedClip) => {
			const alreadySaved = get().clips.find((existing) => existing.id === syncedClip.id);
			if (alreadySaved) return alreadySaved;

			return addClip({
				id: syncedClip.id,
				content: syncedClip.content,
				kind: detectClipKind(syncedClip.content),
				direction: 'received',
				fromDeviceId: syncedClip.fromDeviceId,
				createdAt: syncedClip.createdAt,
				isPinned: false,
			});
		},

		addSentClip: (content) =>
			addClip({
				id: createRandomId(),
				content,
				kind: detectClipKind(content),
				direction: 'sent',
				fromDeviceId: null,
				createdAt: Date.now(),
				isPinned: false,
			}),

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
			await saveClip(clip);
		},

		clearHistory: async () => {
			set({ clips: [], lastCopiedClipId: null });
			await deleteAllClips();
		},

		markCopied: (id) => set({ lastCopiedClipId: id }),
	};
});
