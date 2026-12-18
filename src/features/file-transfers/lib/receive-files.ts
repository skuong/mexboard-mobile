import { File } from 'expo-file-system';
import { useFileTransferStore } from '../file-transfer-store';
import { downloadAndOpenFile } from './download-and-open-file';
import { type FileTransferClient, finishOffer } from './file-transfer-api';
import { deleteTransferFolder, saveTransferDetails, transferFolder } from './received-files-folder';
import { endRunningTransfer, startRunningTransfer } from './running-transfers';
import { safeFileName, uniqueFileName } from './safe-file-name';

/** Downloads and opens every file of an offer, then tells the server it was received. */
export async function receiveFiles(client: FileTransferClient, transferId: string) {
	const store = useFileTransferStore.getState();
	const transfer = store.incoming[transferId];
	if (!transfer || transfer.status === 'downloading' || transfer.status === 'received') return;

	const signal = startRunningTransfer(transferId);
	store.updateIncoming(transferId, { status: 'downloading', receivedBytes: 0 });
	const folder = transferFolder(transferId);
	const takenNames = new Set<string>();
	const savedUris: string[] = [];
	let receivedBytes = 0;
	try {
		for (const [fileIndex, file] of transfer.files.entries()) {
			const name = uniqueFileName(safeFileName(file.name), (candidate) =>
				takenNames.has(candidate),
			);
			takenNames.add(name);
			const destination = new File(folder, name);
			await downloadAndOpenFile({
				client,
				transferId,
				fileIndex,
				file,
				destination,
				signal,
				onChunkReceived: (bytes) => {
					receivedBytes += bytes;
					store.updateIncoming(transferId, { receivedBytes });
				},
			});
			savedUris.push(destination.uri);
		}
		const received = {
			...transfer,
			status: 'received' as const,
			savedUris,
			receivedBytes,
			receivedAt: Date.now(),
		};
		saveTransferDetails(received);
		store.putIncoming(received);
		await finishOffer(client, transferId, 'received').catch((error) =>
			console.warn('Telling the server the files arrived failed', error),
		);
	} catch (error) {
		deleteTransferFolder(transferId);
		store.updateIncoming(transferId, {
			status: signal.aborted ? 'offered' : 'failed',
			receivedBytes: 0,
		});
		if (!signal.aborted) console.warn('Receiving files failed', error);
	} finally {
		endRunningTransfer(transferId);
	}
}

/** Turns the files down: they won't be offered to this phone again. */
export async function declineFiles(client: FileTransferClient, transferId: string) {
	await finishOffer(client, transferId, 'declined');
	useFileTransferStore.getState().removeIncoming(transferId);
}

/** Deletes received files from this phone. */
export function deleteReceivedFiles(transferId: string) {
	deleteTransferFolder(transferId);
	useFileTransferStore.getState().removeIncoming(transferId);
}
