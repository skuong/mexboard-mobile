import { create } from 'zustand';
import type { UserDevice } from '@/features/devices/devices-query';

export type SendKind = 'text' | 'files';

/** What the Send sheet holds while it is open. Files live in the files-to-send store. */
type SendSheetState = {
	isOpen: boolean;
	kind: SendKind;
	text: string;
	/** The chosen devices; none means all devices. */
	chosenDevices: UserDevice[];
	/** Set once files start sending, which locks the sheet on the Files tab. */
	fileTransferId: string | null;
	setKind: (kind: SendKind) => void;
	setText: (text: string) => void;
	setChosenDevices: (chosenDevices: UserDevice[]) => void;
	setFileTransferId: (transferId: string | null) => void;
	/** Starts the sheet over, on a tab and with text shared from another app. */
	open: (kind: SendKind, text?: string) => void;
	close: () => void;
};

export const useSendSheetStore = create<SendSheetState>()((set) => ({
	isOpen: false,
	kind: 'text',
	text: '',
	chosenDevices: [],
	fileTransferId: null,
	// Files can't go to a device whose app is too old for them, so the Files tab drops it.
	setKind: (kind) =>
		set((state) => ({
			kind,
			chosenDevices:
				kind === 'files'
					? state.chosenDevices.filter((device) => device.canReceiveFiles)
					: state.chosenDevices,
		})),
	setText: (text) => set({ text }),
	setChosenDevices: (chosenDevices) => set({ chosenDevices }),
	setFileTransferId: (fileTransferId) => set({ fileTransferId }),
	open: (kind, text = '') =>
		set({ isOpen: true, kind, text, chosenDevices: [], fileTransferId: null }),
	close: () => set({ isOpen: false }),
}));
