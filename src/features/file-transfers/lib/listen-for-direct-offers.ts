import { onRelayMessage } from '@/features/relay/lib/receive-relay';
import { sendRelayMessage } from '@/features/relay/lib/send-relay';
import { type DirectDecline, type DirectOffer, parseDirectOffer } from './direct-messages';
import type { FileTransferClient } from './file-transfer-api';
import { receiveFilesDirectly } from './receive-files-directly';

/** Receives the files that computers on the same network offer. Returns a function that stops. */
export function listenForDirectOffers(client: FileTransferClient) {
	return onRelayMessage(({ fromDeviceId: senderNamedByServer, body }) => {
		const offer = parseDirectOffer(body);
		const isForThisPhone =
			offer?.toDeviceId === client.deviceId && offer.fromDeviceId === senderNamedByServer;
		if (isForThisPhone) receiveOrDecline(client, offer);
	});
}

async function receiveOrDecline(client: FileTransferClient, offer: DirectOffer) {
	if (await receiveFilesDirectly(client, offer)) return;
	const decline: DirectDecline = {
		kind: 'direct-files-decline',
		fromDeviceId: client.deviceId,
		toDeviceId: offer.fromDeviceId,
		transferId: offer.transfer.id,
	};
	sendRelayMessage(decline, [offer.fromDeviceId]);
}
