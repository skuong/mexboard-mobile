import * as SecureStore from 'expo-secure-store';
import { type SyncKey, syncKeyFromBase64Url, syncKeyToBase64Url } from './sync-key';

/** Kept in the phone's secure storage (Keychain, Keystore), like the session token. */
const STORAGE_KEY = 'mexboard.sync-key';

export async function loadSyncKey(): Promise<SyncKey | null> {
	const stored = await SecureStore.getItemAsync(STORAGE_KEY);
	return stored ? syncKeyFromBase64Url(stored) : null;
}

export async function saveSyncKey(key: SyncKey): Promise<void> {
	await SecureStore.setItemAsync(STORAGE_KEY, syncKeyToBase64Url(key));
}

export async function deleteSyncKey(): Promise<void> {
	await SecureStore.deleteItemAsync(STORAGE_KEY);
}
