import { useSettingsStore } from '@/features/settings/settings-store';
import { type IncomingTransfer, useFileTransferStore } from '../file-transfer-store';
import { chooseDestinations } from './choose-destinations';
import { directDownloadModule } from './direct-download-module';
import type { DirectEndpoint, DirectOffer } from './direct-messages';
import type { FileTransferClient } from './file-transfer-api';
import { fetchWaitingOffers } from './handle-file-message';
import { isOnMobileData } from './is-on-mobile-data';
import { keepReceivedTransfer } from './keep-received-transfer';
import { openFileOffer } from './open-file-offer';
import { deleteTransferFolder } from './received-files-folder';
import { endRunningTransfer, startRunningTransfer } from './running-transfers';

function openDirectOffer({ fromDeviceId, transfer }: DirectOffer): IncomingTransfer | null {
	const now = Date.now();
	const opened = openFileOffer({ ...transfer, fromDeviceId, createdAt: now, expiresAt: now });
	return opened && { ...opened, status: 'downloading', isDirect: true };
}

async function canReceiveDirectly(): Promise<boolean> {
	// Direct files save without asking. A user who wants to be asked gets the server's offer instead.
	const { shareFilesDirectly, autoDownloadSmallFiles } = useSettingsStore.getState();
	return shareFilesDirectly && autoDownloadSmallFiles && !(await isOnMobileData());
}

/** Returns false when the computer has to send the files through the server instead. */
export async function receiveFilesDirectly(
	client: FileTransferClient,
	offer: DirectOffer,
): Promise<boolean> {
	if (!directDownloadModule || !(await canReceiveDirectly())) return false;
	const transfer = openDirectOffer(offer);
	if (!transfer || useFileTransferStore.getState().incoming[transfer.id]) return false;

	const signal = startRunningTransfer(transfer.id);
	const stop = () => directDownloadModule?.stop(transfer.id);
	signal.addEventListener('abort', stop);
	const stopFollowing = showProgress(transfer);
	try {
		return await downloadFiles(transfer, offer.endpoint);
	} catch (error) {
		console.warn('Receiving files directly failed', error);
		forgetTransfer(transfer.id);
		// The computer may have noticed first, and offered the files again while they were listed here.
		fetchWaitingOffers(client);
		return false;
	} finally {
		stopFollowing();
		signal.removeEventListener('abort', stop);
		endRunningTransfer(transfer.id);
	}
}

/** The card shows up with the first progress, so a computer out of reach leaves no trace. */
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

async function downloadFiles(transfer: IncomingTransfer, endpoint: DirectEndpoint) {
	const destinations = chooseDestinations(transfer);
	const end = await directDownloadModule?.receive({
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
	return end !== 'unreachable';
}

function forgetTransfer(id: string) {
	deleteTransferFolder(id);
	useFileTransferStore.getState().removeIncoming(id);
}
