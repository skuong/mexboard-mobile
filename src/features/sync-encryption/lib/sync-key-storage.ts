import * as SecureStore from 'expo-secure-store';
import { type SyncKey, syncKeyFromBase64Url, syncKeyToBase64Url } from './sync-key';

/** Kept in the phone's secure storage (Keychain, Keystore), like the session token. */
const STORAGE_KEY = 'mexboard.sync-key';
/** Set when the user turned encryption off on this phone. */
const TURNED_OFF_HERE_KEY = 'mexboard.sync-encryption-turned-off-here';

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

/** Whether the user turned encryption off on this phone. Only then does it send plain text. */
export async function loadTurnedOffHere(): Promise<boolean> {
	return (await SecureStore.getItemAsync(TURNED_OFF_HERE_KEY)) !== null;
}

export async function saveTurnedOffHere(turnedOffHere: boolean): Promise<void> {
	if (turnedOffHere) await SecureStore.setItemAsync(TURNED_OFF_HERE_KEY, 'yes');
	else await SecureStore.deleteItemAsync(TURNED_OFF_HERE_KEY);
}
