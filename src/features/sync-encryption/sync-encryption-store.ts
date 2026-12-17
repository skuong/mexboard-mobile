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
	/** A key another device approved this phone with, kept until the user checks its code. */
	unconfirmedKey: SyncKey | null;
	/** True once the user turned encryption off on this phone. */
	turnedOffHere: boolean;
	setLocalKey: (key: SyncKey | null) => void;
	setAccount: (account: AccountEncryption) => void;
	setPendingRequest: (request: PendingKeyRequest | null) => void;
	setUnconfirmedKey: (key: SyncKey | null) => void;
	setTurnedOffHere: (turnedOffHere: boolean) => void;
};

export const useSyncEncryptionStore = create<SyncEncryptionState>()((set) => ({
	localKey: null,
	account: { state: 'unknown' },
	pendingRequest: null,
	unconfirmedKey: null,
	turnedOffHere: false,
	setLocalKey: (localKey) => set({ localKey }),
	setAccount: (account) => set({ account }),
	setPendingRequest: (pendingRequest) => set({ pendingRequest }),
	setUnconfirmedKey: (unconfirmedKey) => set({ unconfirmedKey }),
	setTurnedOffHere: (turnedOffHere) => set({ turnedOffHere }),
}));

function isAccountKey(key: SyncKey | null): key is SyncKey {
	const { account } = useSyncEncryptionStore.getState();
	return account.state === 'on' && key !== null && getKeyId(key) === account.keyId;
}

/**
 * The key to seal and open clips with: this phone's key, when it is the
 * account's current one. Null while encryption is off or unknown, or while
 * this phone waits for approval.
 */
export function getUsableSyncKey(): SyncKey | null {
	const { localKey } = useSyncEncryptionStore.getState();
	return isAccountKey(localKey) ? localKey : null;
}

/**
 * The key another device approved this phone with, while it is the account's
 * current key and the user hasn't checked its security code.
 */
export function getUnconfirmedSyncKey(): SyncKey | null {
	const { unconfirmedKey } = useSyncEncryptionStore.getState();
	return isAccountKey(unconfirmedKey) ? unconfirmedKey : null;
}

/**
 * Plain text is sent and accepted only when encryption is off because the
 * user turned it off on this phone. The server saying it is off isn't
 * enough: a dishonest server could say so to read clips.
 */
export function allowsPlainText(): boolean {
	const { account, turnedOffHere } = useSyncEncryptionStore.getState();
	return account.state === 'off' && turnedOffHere;
}
