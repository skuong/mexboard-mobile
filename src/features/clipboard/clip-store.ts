import { create } from 'zustand';
import type { Clip, ClipDirection } from '@/features/clipboard/clip';
import {
	deleteAllClips,
	deleteClip,
	loadClipHistory,
	saveClip,
} from '@/features/clipboard/lib/clip-database';
import { detectClipKind } from '@/features/clipboard/lib/detect-clip-kind';
import { createRandomId } from '@/lib/create-random-id';

/** The id and time the server gave a received clip. Sent clips get local ones. */
type ServerAssignedFields = Pick<Clip, 'id' | 'createdAt'>;

type ClipState = {
	/** Newest first. */
	clips: Clip[];
	/** The clip this app most recently put on the system clipboard. */
	lastCopiedClipId: string | null;
	/** False until saved clips are read, so sync doesn't mistake old clips for new ones. */
	isHistoryLoaded: boolean;
	loadHistory: () => Promise<void>;
	/** Saves a clip. A clip whose id is already saved is returned as is. */
	addClip: (
		content: string,
		direction: ClipDirection,
		serverFields?: ServerAssignedFields,
	) => Promise<Clip>;
	removeClip: (id: string) => Promise<void>;
	clearHistory: () => Promise<void>;
	markCopied: (id: string) => void;
};

export const useClipStore = create<ClipState>()((set, get) => ({
	clips: [],
	lastCopiedClipId: null,
	isHistoryLoaded: false,

	loadHistory: async () => {
		set({ clips: await loadClipHistory(), isHistoryLoaded: true });
	},

	addClip: async (content, direction, serverFields) => {
		const alreadySaved = get().clips.find((existing) => existing.id === serverFields?.id);
		if (alreadySaved) return alreadySaved;

		const clip: Clip = {
			id: serverFields?.id ?? createRandomId(),
			content,
			kind: detectClipKind(content),
			direction,
			createdAt: serverFields?.createdAt ?? Date.now(),
		};
		set((state) => ({
			clips: [clip, ...state.clips.filter((existing) => existing.content !== content)],
		}));
		await saveClip(clip);
		return clip;
	},

	removeClip: async (id) => {
		set((state) => ({ clips: state.clips.filter((clip) => clip.id !== id) }));
		await deleteClip(id);
	},

	clearHistory: async () => {
		set({ clips: [], lastCopiedClipId: null });
		await deleteAllClips();
	},

	markCopied: (id) => set({ lastCopiedClipId: id }),
}));
