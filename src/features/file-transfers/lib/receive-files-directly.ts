import { useSettingsStore } from '@/features/settings/settings-store';
import { type IncomingTransfer, useFileTransferStore } from '../file-transfer-store';
import { chooseDestinations } from './choose-destinations';
import { type DirectDownloadModule, directDownloadModule } from './direct-download-module';
import type { DirectEndpoint, DirectOffer } from './direct-messages';
import type { DirectReceiveEnd } from './direct-receive-end';
import type { FileTransferClient } from './file-transfer-api';
import { fetchWaitingOffers } from './handle-file-message';
import { isOnLocalNetwork } from './is-on-local-network';
import { keepReceivedTransfer } from './keep-received-transfer';
import { openFileOffer } from './open-file-offer';
import { deleteTransferFolder } from './received-files-folder';
import { endRunningTransfer, startRunningTransfer } from './running-transfers';

function openDirectOffer({ fromDeviceId, transfer }: DirectOffer): IncomingTransfer | null {
	const now = Date.now();
	const opened = openFileOffer({ ...transfer, fromDeviceId, createdAt: now, expiresAt: now });
	return opened && { ...opened, status: 'downloading', isDirect: true };
}

function canReceiveDirectly(): boolean {
	// Direct files save without asking. A user who wants to be asked gets the server's offer instead.
	const { shareFilesDirectly, autoDownloadSmallFiles } = useSettingsStore.getState();
	return shareFilesDirectly && autoDownloadSmallFiles && isOnLocalNetwork();
}

export async function receiveFilesDirectly(
	client: FileTransferClient,
	offer: DirectOffer,
): Promise<DirectReceiveEnd> {
	if (!directDownloadModule || !canReceiveDirectly()) return { isSettled: false };
	const transfer = openDirectOffer(offer);
	if (!transfer || useFileTransferStore.getState().incoming[transfer.id]) {
		return { isSettled: false };
	}

	const signal = startRunningTransfer(transfer.id);
	const stop = () => directDownloadModule?.stop(transfer.id);
	signal.addEventListener('abort', stop);
	const stopFollowing = showProgress(transfer);
	try {
		return await downloadFiles(directDownloadModule, transfer, offer.endpoint);
	} catch (error) {
		console.warn('Receiving files directly failed', error);
		forgetTransfer(transfer.id);
		fetchWaitingOffers(client);
		return { isSettled: false, problem: 'broken-off' };
	} finally {
		stopFollowing();
		signal.removeEventListener('abort', stop);
		endRunningTransfer(transfer.id);
	}
}

function showProgress(transfer: IncomingTransfer): () => void {
	const subscription = directDownloadModule?.addListener(
		'onProgress',
		({ transferId, receivedBytes }) => {
			if (transferId !== transfer.id) return;
			useFileTransferStore.getState().putIncoming({ ...transfer, receivedBytes });
		},
	);
	return () => subscription?.remove();
}

async function downloadFiles(
	downloads: DirectDownloadModule,
	transfer: IncomingTransfer,
	endpoint: DirectEndpoint,
): Promise<DirectReceiveEnd> {
	const destinations = chooseDestinations(transfer);
	const end = await downloads.receive({
		transferId: transfer.id,
		endpoint,
		files: transfer.files.map(({ size, key, encoding }, index) => ({
			uri: destinations[index].uri,
			size,
			key,
			isCompressed: encoding === 'zstd',
		})),
	});
	if (end === 'received') keepReceivedTransfer(transfer, destinations);
	else forgetTransfer(transfer.id);
	const isSettled = end === 'received' || end === 'stopped';
	return isSettled ? { isSettled } : { isSettled, problem: end };
}

function forgetTransfer(id: string) {
	deleteTransferFolder(id);
	useFileTransferStore.getState().removeIncoming(id);
}
