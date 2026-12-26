import { useFileTransferStore } from '../file-transfer-store';
import { chooseDestinations } from './choose-destinations';
import { downloadAndOpenFile } from './download-and-open-file';
import { type FileTransferClient, finishOffer } from './file-transfer-api';
import { keepReceivedTransfer } from './keep-received-transfer';
import { deleteTransferFolder } from './received-files-folder';
import { endRunningTransfer, startRunningTransfer } from './running-transfers';

/** Downloads and opens every file of an offer, then tells the server it was received. */
export async function receiveFiles(client: FileTransferClient, transferId: string) {
	const store = useFileTransferStore.getState();
	const transfer = store.incoming[transferId];
	if (!transfer || transfer.status === 'downloading' || transfer.status === 'received') return;

	const signal = startRunningTransfer(transferId);
	store.updateIncoming(transferId, { status: 'downloading', receivedBytes: 0 });
	let receivedBytes = 0;
	try {
		const destinations = chooseDestinations(transfer);
		for (const [fileIndex, file] of transfer.files.entries()) {
			await downloadAndOpenFile({
				client,
				transferId,
				fileIndex,
				file,
				destination: destinations[fileIndex],
				signal,
				onChunkReceived: (bytes) => {
					receivedBytes += bytes;
					store.updateIncoming(transferId, { receivedBytes });
				},
			});
		}
		keepReceivedTransfer(transfer, destinations);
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
