import { create } from 'zustand';
import type { Clip } from '@/features/clipboard/clip';
import {
	deleteAllClips,
	deleteClip,
	loadClipHistory,
	saveClip,
} from '@/features/clipboard/lib/clip-database';
import { detectClipKind } from '@/features/clipboard/lib/detect-clip-kind';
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
	removeClip: (id: string) => Promise<void>;
	clearHistory: () => Promise<void>;
	markCopied: (id: string) => void;
};

export const useClipStore = create<ClipState>()((set, get) => {
	/** Puts the clip at the top, replacing any older clip with the same content. */
	const addClip = async (clip: Clip) => {
		set((state) => ({
			clips: [clip, ...state.clips.filter((existing) => existing.content !== clip.content)],
		}));
		await saveClip(clip);
		return clip;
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
			}),

		removeClip: async (id) => {
			set((state) => ({ clips: state.clips.filter((clip) => clip.id !== id) }));
			await deleteClip(id);
		},

		clearHistory: async () => {
			set({ clips: [], lastCopiedClipId: null });
			await deleteAllClips();
		},

		markCopied: (id) => set({ lastCopiedClipId: id }),
	};
});
