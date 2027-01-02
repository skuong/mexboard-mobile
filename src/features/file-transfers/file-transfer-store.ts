import { create } from 'zustand';
import type { DirectProblem } from './lib/direct-problem';
import type { FileToSend } from './lib/file-to-send';
import type { FileTransferClient } from './lib/file-transfer-api';
import type { FileOfferOutcome, ManifestFile } from './lib/file-transfer-protocol';

export type OutgoingStatus = 'uploading' | 'waiting' | 'sent' | 'failed' | 'cancelled';

export type OutgoingTransfer = {
	id: string;
	files: FileToSend[];
	totalBytes: number;
	sentBytes: number;
	isDirect: boolean;
	toDeviceIds: string[];
	target: string;
	status: OutgoingStatus;
	failureMessage?: string;
	deliveries: Record<string, FileOfferOutcome>;
	directProblems: Record<string, DirectProblem>;
};

export type IncomingTransfer = {
	id: string;
	fromDeviceId: string;
	files: ManifestFile[];
	totalBytes: number;
	receivedBytes: number;
	sentAt: number;
	expiresAt: number;
	status: 'offered' | 'downloading' | 'received' | 'failed';
	isDirect?: boolean;
	savedUris: string[];
	receivedAt: number | null;
};

type FileTransferState = {
	client: FileTransferClient | null;
	outgoing: Record<string, OutgoingTransfer>;
	incoming: Record<string, IncomingTransfer>;
	setClient: (client: FileTransferClient | null) => void;
	putOutgoing: (transfer: OutgoingTransfer) => void;
	updateOutgoing: (id: string, change: Partial<OutgoingTransfer>) => void;
	removeOutgoing: (id: string) => void;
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
	removeOutgoing: (id) =>
		set((state) => {
			const { [id]: _removed, ...rest } = state.outgoing;
			return { outgoing: rest };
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
