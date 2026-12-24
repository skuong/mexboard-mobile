import { Directory, File } from 'expo-file-system';
import { requestPermissionsAsync, saveToLibraryAsync } from 'expo-media-library';
import { shareAsync } from 'expo-sharing';
import { useFileTransferStore } from '../file-transfer-store';
import { deleteTransferFolder, saveTransferDetails } from './received-files-folder';

/** Asks the user for a folder, such as Downloads, and copies the file there. Returns false if they backed out. */
export async function saveToFolder(uri: string): Promise<boolean> {
	let folder: Directory;
	try {
		folder = await Directory.pickDirectoryAsync();
	} catch {
		return false;
	}
	await new File(uri).copy(folder);
	return true;
}

export function canSaveToPhotos(mimeType: string): boolean {
	return mimeType.startsWith('image/') || mimeType.startsWith('video/');
}

/** Returns false when the user didn't allow it. */
export async function saveToPhotos(uri: string): Promise<boolean> {
	const { granted } = await requestPermissionsAsync(true);
	if (!granted) return false;
	await saveToLibraryAsync(uri);
	return true;
}

/** Opens the file in the app the phone uses for its type. */
export async function openFile(uri: string, mimeType: string) {
	await File.preview(new File(uri), { mimeType });
}

export async function shareFile(uri: string, mimeType: string) {
	await shareAsync(uri, { mimeType });
}

/** Deletes one received file. The transfer goes too once none of its files are left. */
export function deleteReceivedFile(transferId: string, fileIndex: number) {
	const store = useFileTransferStore.getState();
	const transfer = store.incoming[transferId];
	if (!transfer) return;

	const file = new File(transfer.savedUris[fileIndex]);
	if (file.exists) file.delete();
	const savedUris = transfer.savedUris.map((uri, index) => (index === fileIndex ? '' : uri));
	if (savedUris.every((uri) => uri === '')) {
		deleteTransferFolder(transferId);
		store.removeIncoming(transferId);
		return;
	}
	const updated = { ...transfer, savedUris };
	saveTransferDetails(updated);
	store.putIncoming(updated);
}
