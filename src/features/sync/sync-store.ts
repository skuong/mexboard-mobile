import { create } from 'zustand';
import type { ConnectionStatus, SyncConnection } from '@/features/sync/lib/sync-connection';
import type { OutgoingClip, OutgoingRelay } from '@/features/sync/lib/sync-protocol';

/** The connection's status, or 'needs-plan' when the user has no plan and sync stays off. */
export type SyncStatus = ConnectionStatus | 'needs-plan';

type SyncState = {
	status: SyncStatus;
	connection: SyncConnection | null;
	setStatus: (status: SyncStatus) => void;
	setConnection: (connection: SyncConnection | null) => void;
	/** Sends a clip to the user's other devices. Returns false when not connected. */
	sendClip: (clip: OutgoingClip) => boolean;
	/** Sends a sealed relay message. Returns false when not connected. */
	sendRelay: (relay: OutgoingRelay) => boolean;
};

export const useSyncStore = create<SyncState>()((set, get) => ({
	status: 'offline',
	connection: null,
	setStatus: (status) => set({ status }),
	setConnection: (connection) => set({ connection }),
	sendClip: (clip) => get().connection?.sendClip(clip) ?? false,
	sendRelay: (relay) => get().connection?.sendRelay(relay) ?? false,
}));
