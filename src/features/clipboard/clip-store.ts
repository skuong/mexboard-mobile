import { create } from 'zustand';
import { type Clip, type ClipDirection, createClipId } from '@/features/clipboard/clip';
import {
	deleteAllClips,
	deleteClip,
	loadClipHistory,
	saveClip,
} from '@/features/clipboard/lib/clip-database';
import { detectClipKind } from '@/features/clipboard/lib/detect-clip-kind';

type ClipState = {
	/** Newest first. */
	clips: Clip[];
	/** The clip this app most recently put on the system clipboard. */
	lastCopiedClipId: string | null;
	loadHistory: () => Promise<void>;
	addClip: (content: string, direction: ClipDirection) => Promise<Clip>;
	removeClip: (id: string) => Promise<void>;
	clearHistory: () => Promise<void>;
	markCopied: (id: string) => void;
};

export const useClipStore = create<ClipState>()((set) => ({
	clips: [],
	lastCopiedClipId: null,

	loadHistory: async () => {
		set({ clips: await loadClipHistory() });
	},

	addClip: async (content, direction) => {
		const clip: Clip = {
			id: createClipId(),
			content,
			kind: detectClipKind(content),
			direction,
			createdAt: Date.now(),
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
