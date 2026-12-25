import { create } from 'zustand';
import type { SendKind } from './send-sheet-store';

/**
 * The Send sheet tab a tile asked for that hasn't opened yet. A signed-out
 * phone can't show the sheet, so the request waits for the sign-in.
 */
type SendLinkState = {
	requestedKind: SendKind | null;
	request: (kind: SendKind) => void;
	clear: () => void;
};

export const useSendLinkStore = create<SendLinkState>()((set) => ({
	requestedKind: null,
	request: (requestedKind) => set({ requestedKind }),
	clear: () => set({ requestedKind: null }),
}));
