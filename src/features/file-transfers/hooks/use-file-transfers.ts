import { useEffect } from 'react';
import { useDeviceId } from '@/features/devices/hooks/use-device-id';
import { useHeldSyncKeyId } from '@/features/devices/hooks/use-held-sync-key-id';
import { useFileTransferStore } from '../file-transfer-store';
import { listOffers } from '../lib/file-transfer-api';
import { receiveFileOffer } from '../lib/handle-file-message';
import { loadReceivedTransfers } from '../lib/received-files-folder';

/**
 * While signed in: lets the server's file messages start downloads, shows the
 * files received earlier and picks up offers that came while the app was closed.
 */
export function useFileTransfers(sessionToken: string) {
	const deviceId = useDeviceId();
	const syncKeyId = useHeldSyncKeyId();

	useEffect(() => {
		const { putIncoming } = useFileTransferStore.getState();
		for (const transfer of loadReceivedTransfers()) putIncoming(transfer);
	}, []);

	useEffect(() => {
		if (!deviceId) return;
		const client = { sessionToken, deviceId };
		useFileTransferStore.getState().setClient(client);
		// Offers sealed with the sync key can only be opened once this phone holds it.
		if (syncKeyId) {
			listOffers(client)
				.then((offers) => {
					for (const offer of offers) receiveFileOffer(offer, { announce: false });
				})
				.catch((error) => console.warn('Loading waiting files failed', error));
		}
		return () => useFileTransferStore.getState().setClient(null);
	}, [sessionToken, deviceId, syncKeyId]);
}
