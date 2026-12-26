import { useEffect } from 'react';
import { useDeviceId } from '@/features/devices/hooks/use-device-id';
import { useHeldSyncKeyId } from '@/features/devices/hooks/use-held-sync-key-id';
import { useFileTransferStore } from '../file-transfer-store';
import { fetchWaitingOffers } from '../lib/handle-file-message';
import { listenForDirectOffers } from '../lib/listen-for-direct-offers';
import { loadReceivedTransfers } from '../lib/received-files-folder';
import { reportInterruptedUploads } from '../lib/report-interrupted-uploads';
import { useBackgroundUploads } from './use-background-uploads';

/**
 * While signed in: lets the server's file messages start downloads, shows the
 * files received earlier, picks up offers that came while the app was closed
 * and follows uploads that run in the background.
 */
export function useFileTransfers(sessionToken: string, accountId: string) {
	const deviceId = useDeviceId();
	const syncKeyId = useHeldSyncKeyId();
	useBackgroundUploads();

	useEffect(() => {
		const { putIncoming } = useFileTransferStore.getState();
		for (const transfer of loadReceivedTransfers(accountId)) putIncoming(transfer);
	}, [accountId]);

	useEffect(() => {
		if (!deviceId) return;
		const client = { sessionToken, deviceId };
		useFileTransferStore.getState().setClient(client);
		reportInterruptedUploads(client);
		// Offers sealed with the sync key can only be opened once this phone holds it.
		if (syncKeyId) fetchWaitingOffers(client);
		const stopListening = listenForDirectOffers(client);
		return () => {
			stopListening();
			useFileTransferStore.getState().setClient(null);
		};
	}, [sessionToken, deviceId, syncKeyId]);
}
