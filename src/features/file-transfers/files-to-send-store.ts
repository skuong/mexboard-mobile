import { create } from 'zustand';
import type { FileToSend } from './lib/file-to-send';

/** The files the Send sheet's Files tab is about to send, from the share sheet or a picker. */
type FilesToSendState = {
	files: FileToSend[];
	addFiles: (files: FileToSend[]) => void;
	removeFiles: (files: FileToSend[]) => void;
	clearFiles: () => void;
};

export const useFilesToSendStore = create<FilesToSendState>()((set) => ({
	files: [],
	addFiles: (files) =>
		set((state) => ({
			files: [
				...state.files,
				...files.filter((file) => !state.files.some((f) => f.uri === file.uri)),
			],
		})),
	removeFiles: (removed) =>
		set((state) => ({ files: state.files.filter((file) => !removed.includes(file)) })),
	clearFiles: () => set({ files: [] }),
}));
