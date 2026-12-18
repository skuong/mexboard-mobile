import { create } from 'zustand';
import type { FileTransferClient } from './lib/file-transfer-api';
import type { FileOfferOutcome, ManifestFile } from './lib/file-transfer-protocol';

export type OutgoingTransfer = {
	id: string;
	fileNames: string[];
	totalBytes: number;
	sentBytes: number;
	toDeviceIds: string[];
	status: 'uploading' | 'sent' | 'failed' | 'cancelled';
	/** What to tell the user about why it failed, once it has. */
	failureMessage?: string;
	/** How each device finished with the files, once it says. */
	deliveries: Record<string, FileOfferOutcome>;
};

export type IncomingTransfer = {
	id: string;
	fromDeviceId: string;
	files: ManifestFile[];
	totalBytes: number;
	receivedBytes: number;
	/** When the other device finished sending them. */
	sentAt: number;
	/** When the server deletes the files if they haven't been downloaded. */
	expiresAt: number;
	status: 'offered' | 'downloading' | 'received' | 'failed';
	/** Where each file was saved on this phone, once received. */
	savedUris: string[];
	receivedAt: number | null;
};

type FileTransferState = {
	/** Set while the app is signed in, so messages from the server can start downloads. */
	client: FileTransferClient | null;
	outgoing: Record<string, OutgoingTransfer>;
	incoming: Record<string, IncomingTransfer>;
	setClient: (client: FileTransferClient | null) => void;
	putOutgoing: (transfer: OutgoingTransfer) => void;
	updateOutgoing: (id: string, change: Partial<OutgoingTransfer>) => void;
	putIncoming: (transfer: IncomingTransfer) => void;
	updateIncoming: (id: string, change: Partial<IncomingTransfer>) => void;
	removeIncoming: (id: string) => void;
};

export const useFileTransferStore = create<FileTransferState>()((set) => ({
	client: null,
	outgoing: {},
	incoming: {},
	setClient: (client) => set({ client }),
	putOutgoing: (transfer) =>
		set((state) => ({ outgoing: { ...state.outgoing, [transfer.id]: transfer } })),
	updateOutgoing: (id, change) =>
		set((state) => {
			const transfer = state.outgoing[id];
			return transfer ? { outgoing: { ...state.outgoing, [id]: { ...transfer, ...change } } } : {};
		}),
	putIncoming: (transfer) =>
		set((state) => ({ incoming: { ...state.incoming, [transfer.id]: transfer } })),
	updateIncoming: (id, change) =>
		set((state) => {
			const transfer = state.incoming[id];
			return transfer ? { incoming: { ...state.incoming, [id]: { ...transfer, ...change } } } : {};
		}),
	removeIncoming: (id) =>
		set((state) => {
			const { [id]: _removed, ...rest } = state.incoming;
			return { incoming: rest };
		}),
}));
