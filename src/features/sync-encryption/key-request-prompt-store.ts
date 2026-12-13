import { create } from 'zustand';
import type { KeyRequestPrompt } from './lib/answer-key-requests';

/** New devices waiting for this phone to approve sharing the sync key. */
type KeyRequestPromptState = {
	prompts: KeyRequestPrompt[];
	addPrompt: (prompt: KeyRequestPrompt) => void;
	removePrompt: (id: string) => void;
	replacePrompts: (prompts: KeyRequestPrompt[]) => void;
};

export const useKeyRequestPromptStore = create<KeyRequestPromptState>()((set) => ({
	prompts: [],
	addPrompt: (prompt) =>
		set((state) => ({
			prompts: [...state.prompts.filter((existing) => existing.id !== prompt.id), prompt],
		})),
	removePrompt: (id) =>
		set((state) => ({ prompts: state.prompts.filter((prompt) => prompt.id !== id) })),
	replacePrompts: (prompts) => set({ prompts }),
}));
