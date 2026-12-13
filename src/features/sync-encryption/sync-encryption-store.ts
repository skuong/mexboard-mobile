import { create } from 'zustand';
import type { KeyRequestSecret } from './lib/key-transfer';
import { getKeyId, type SyncKey } from './lib/sync-key';

/** Whether the account uses end-to-end encryption, as the server last said. */
export type AccountEncryption =
	/** Not heard from the server yet: nothing is sent until it is known. */
	{ state: 'unknown' } | { state: 'off' } | { state: 'on'; keyId: string };

/** A key request this phone made and is waiting on. */
export type PendingKeyRequest = {
	id: string;
	secret: KeyRequestSecret;
	pairingCode: string;
	/** When the server drops the request, in milliseconds since 1970. */
	expiresAt: number;
};

type SyncEncryptionState = {
	localKey: SyncKey | null;
	account: AccountEncryption;
	pendingRequest: PendingKeyRequest | null;
	setLocalKey: (key: SyncKey | null) => void;
	setAccount: (account: AccountEncryption) => void;
	setPendingRequest: (request: PendingKeyRequest | null) => void;
};

export const useSyncEncryptionStore = create<SyncEncryptionState>()((set) => ({
	localKey: null,
	account: { state: 'unknown' },
	pendingRequest: null,
	setLocalKey: (localKey) => set({ localKey }),
	setAccount: (account) => set({ account }),
	setPendingRequest: (pendingRequest) => set({ pendingRequest }),
}));

/**
 * The key to seal and open clips with: this phone's key, when it is the
 * account's current one. Null while encryption is off or unknown, or while
 * this phone waits for approval.
 */
export function getUsableSyncKey(): SyncKey | null {
	const { localKey, account } = useSyncEncryptionStore.getState();
	if (account.state !== 'on' || !localKey) return null;
	return getKeyId(localKey) === account.keyId ? localKey : null;
}
