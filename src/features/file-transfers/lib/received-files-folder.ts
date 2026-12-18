import { Directory, File, Paths } from 'expo-file-system';
import type { IncomingTransfer } from '../file-transfer-store';

/**
 * Received files stay in the app's own storage, one folder per transfer, until
 * the user saves, shares or deletes them. `transfer.json` keeps what the Inbox
 * shows about them, without the file keys.
 */
const DETAILS_FILE = 'transfer.json';

/** Received files the user hasn't deleted are cleared from the app after this long. */
export const RECEIVED_FILES_KEPT_MS = 7 * 24 * 60 * 60 * 1000;

function receivedFolder(): Directory {
	return new Directory(Paths.document, 'received');
}

export function transferFolder(transferId: string): Directory {
	const folder = new Directory(receivedFolder(), transferId);
	if (!folder.exists) folder.create({ intermediates: true });
	return folder;
}

export function saveTransferDetails(transfer: IncomingTransfer) {
	const details = { ...transfer, files: transfer.files.map(({ key: _key, ...file }) => file) };
	const file = new File(transferFolder(transfer.id), DETAILS_FILE);
	file.write(JSON.stringify(details));
}

/** The transfers received earlier, newest first. Ones older than RECEIVED_FILES_KEPT_MS are deleted. */
export function loadReceivedTransfers(now = Date.now()): IncomingTransfer[] {
	const folder = receivedFolder();
	if (!folder.exists) return [];
	const transfers: IncomingTransfer[] = [];
	for (const entry of folder.list()) {
		if (!(entry instanceof Directory)) continue;
		const details = new File(entry, DETAILS_FILE);
		if (!details.exists) continue;
		try {
			const saved = JSON.parse(details.textSync()) as IncomingTransfer;
			if (now - (saved.receivedAt ?? 0) > RECEIVED_FILES_KEPT_MS) {
				entry.delete();
				continue;
			}
			transfers.push({ ...saved, files: saved.files.map((file) => ({ ...file, key: '' })) });
		} catch {
			// A folder with unreadable details is left for "Delete" to clear.
		}
	}
	return transfers.sort((a, b) => (b.receivedAt ?? 0) - (a.receivedAt ?? 0));
}

export function deleteTransferFolder(transferId: string) {
	const folder = new Directory(receivedFolder(), transferId);
	if (folder.exists) folder.delete();
}
