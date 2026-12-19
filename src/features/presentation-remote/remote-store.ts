import { create } from 'zustand';
import type { PresentationState } from './lib/remote-messages';

/** A presentation running on one of the user's desktops, as this phone last heard of it. */
export type RunningPresentation = {
	deviceId: string;
	state: PresentationState;
	/** When this phone got the state, on its own clock. */
	receivedAt: number;
};

type RemoteState = {
	presentation: RunningPresentation | null;
	showState: (deviceId: string, state: PresentationState, receivedAt: number) => void;
	/** Forgets the presentation, if it is the one that ended. */
	endSession: (sessionId: string) => void;
};

export const useRemoteStore = create<RemoteState>()((set) => ({
	presentation: null,
	showState: (deviceId, state, receivedAt) =>
		set({ presentation: { deviceId, state, receivedAt } }),
	endSession: (sessionId) =>
		set(({ presentation }) =>
			presentation?.state.sessionId === sessionId ? { presentation: null } : {},
		),
}));
