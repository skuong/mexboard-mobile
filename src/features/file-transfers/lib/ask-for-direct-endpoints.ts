import { onRelayMessage } from '@/features/relay/lib/receive-relay';
import { sendRelayMessage } from '@/features/relay/lib/send-relay';
import { waitForSyncConnection } from '@/features/sync/lib/wait-for-sync-connection';
import { useSyncStore } from '@/features/sync/sync-store';
import { type DirectAsk, type DirectEndpoint, parseDirectAnswer } from './direct-messages';
import type { SealedTransfer } from './file-transfer-api';

const ANSWER_TIMEOUT_MS = 4000;

export async function askForDirectEndpoints(
	phoneDeviceId: string,
	computerIds: string[],
	transfer: SealedTransfer,
): Promise<DirectEndpoint[]> {
	if (computerIds.length === 0 || !(await waitForSyncConnection())) return [];

	return new Promise((resolve) => {
		const endpoints: DirectEndpoint[] = [];
		const unanswered = new Set(computerIds);

		const finish = () => {
			clearTimeout(timeout);
			stopListening();
			stopWatchingConnection();
			resolve(endpoints);
		};
		const timeout = setTimeout(finish, ANSWER_TIMEOUT_MS);
		const stopListening = onRelayMessage(({ fromDeviceId: senderNamedByServer, body }) => {
			const answer = parseDirectAnswer(body);
			const isForThisAsk =
				answer?.transferId === transfer.id &&
				answer.toDeviceId === phoneDeviceId &&
				answer.fromDeviceId === senderNamedByServer &&
				unanswered.has(answer.fromDeviceId);
			if (!isForThisAsk) return;

			unanswered.delete(answer.fromDeviceId);
			if (answer.endpoint) endpoints.push(answer.endpoint);
			if (unanswered.size === 0) finish();
		});
		const stopWatchingConnection = useSyncStore.subscribe(({ status }) => {
			if (status !== 'live') finish();
		});

		for (const toDeviceId of computerIds) {
			const ask: DirectAsk = {
				kind: 'direct-files-ask',
				fromDeviceId: phoneDeviceId,
				toDeviceId,
				transfer,
			};
			sendRelayMessage(ask, [toDeviceId]);
		}
	});
}
