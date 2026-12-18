import { getCachedDeviceName } from '@/features/devices/lib/device-name';
import { useSettingsStore } from '@/features/settings/settings-store';
import type { ServerMessage } from '@/features/sync/lib/sync-protocol';
import { useToastStore } from '@/features/toast/toast-store';
import { useFileTransferStore } from '../file-transfer-store';
import { AUTO_DOWNLOAD_MAX_SIZE } from './file-transfer-limits';
import type { FileOffer } from './file-transfer-protocol';
import { openFileOffer } from './open-file-offer';
import { receiveFiles } from './receive-files';
import { stopRunningTransfer } from './running-transfers';

type FileMessage = Extract<
	ServerMessage,
	{ type: 'file-offer' | 'file-withdrawn' | 'file-delivery' }
>;

/** Keeps the offer and, when it is small and the setting is on, downloads it right away. */
export function receiveFileOffer(offer: FileOffer, { announce }: { announce: boolean }) {
	const store = useFileTransferStore.getState();
	if (store.incoming[offer.id]) return;
	const transfer = openFileOffer(offer);
	if (!transfer) return;
	store.putIncoming(transfer);

	const isSmall = transfer.totalBytes <= AUTO_DOWNLOAD_MAX_SIZE;
	if (store.client && isSmall && useSettingsStore.getState().autoDownloadSmallFiles) {
		receiveFiles(store.client, transfer.id);
	} else if (announce) {
		const count = transfer.files.length;
		useToastStore.getState().showToast({
			title: `${count === 1 ? 'A file' : `${count} files`} from ${getCachedDeviceName(transfer.fromDeviceId)}`,
			message: 'Open the Inbox to download.',
		});
	}
}

export function handleFileMessage(message: FileMessage) {
	const store = useFileTransferStore.getState();
	switch (message.type) {
		case 'file-offer':
			return receiveFileOffer(message.offer, { announce: true });
		case 'file-withdrawn':
			if (store.incoming[message.transferId]?.status === 'received') return;
			stopRunningTransfer(message.transferId);
			return store.removeIncoming(message.transferId);
		case 'file-delivery': {
			const transfer = store.outgoing[message.transferId];
			if (!transfer) return;
			return store.updateOutgoing(message.transferId, {
				deliveries: { ...transfer.deliveries, [message.deviceId]: message.outcome },
			});
		}
	}
}
