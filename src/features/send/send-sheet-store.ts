import { create } from 'zustand';
import type { UserDevice } from '@/features/devices/devices-query';

export type SendKind = 'text' | 'files';

/** What the Send sheet holds while it is open. Files live in the files-to-send store. */
type SendSheetState = {
	kind: SendKind;
	text: string;
	/** The chosen devices; none means all devices. */
	chosenDevices: UserDevice[];
	/** Set once files start sending, which locks the sheet on the Files tab. */
	fileTransferId: string | null;
	setKind: (kind: SendKind) => void;
	setText: (text: string) => void;
	setChosenDevices: (chosenDevices: UserDevice[]) => void;
	setFileTransferId: (transferId: string) => void;
	/** Starts the sheet over, on a tab and with text shared from another app. */
	open: (kind: SendKind, text?: string) => void;
};

export const useSendSheetStore = create<SendSheetState>()((set) => ({
	kind: 'text',
	text: '',
	chosenDevices: [],
	fileTransferId: null,
	setKind: (kind) => set({ kind }),
	setText: (text) => set({ text }),
	setChosenDevices: (chosenDevices) => set({ chosenDevices }),
	setFileTransferId: (fileTransferId) => set({ fileTransferId }),
	open: (kind, text = '') => set({ kind, text, chosenDevices: [], fileTransferId: null }),
}));
