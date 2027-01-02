import { onRelayMessage } from '@/features/relay/lib/receive-relay';
import { sendRelayMessage } from '@/features/relay/lib/send-relay';
import { type DirectOffer, parseDirectOffer, type ReplyToDirectOffer } from './direct-messages';
import type { FileTransferClient } from './file-transfer-api';
import { receiveFilesDirectly } from './receive-files-directly';

export function listenForDirectOffers(client: FileTransferClient) {
	return onRelayMessage(({ fromDeviceId: senderNamedByServer, body }) => {
		const offer = parseDirectOffer(body);
		const isForThisPhone =
			offer?.toDeviceId === client.deviceId && offer.fromDeviceId === senderNamedByServer;
		if (isForThisPhone) receiveOrDecline(client, offer);
	});
}

async function receiveOrDecline(client: FileTransferClient, offer: DirectOffer) {
	replyToOffer(client, offer, 'direct-files-trying');
	if (await receiveFilesDirectly(client, offer)) return;
	replyToOffer(client, offer, 'direct-files-decline');
}

function replyToOffer(
	client: FileTransferClient,
	offer: DirectOffer,
	kind: ReplyToDirectOffer['kind'],
) {
	const reply: ReplyToDirectOffer = {
		kind,
		fromDeviceId: client.deviceId,
		toDeviceId: offer.fromDeviceId,
		transferId: offer.transfer.id,
	};
	sendRelayMessage(reply, [offer.fromDeviceId]);
}
