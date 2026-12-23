import { create } from 'zustand';
import type { FileToSend } from './lib/file-to-send';

/** The files the Send sheet's Files tab is about to send, from the share sheet or the file picker. */
type FilesToSendState = {
	files: FileToSend[];
	addFiles: (files: FileToSend[]) => void;
	removeFile: (uri: string) => void;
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
	removeFile: (uri) => set((state) => ({ files: state.files.filter((file) => file.uri !== uri) })),
	clearFiles: () => set({ files: [] }),
}));
