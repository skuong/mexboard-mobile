import { useClipStore } from '@/features/clipboard/clip-store';
import type { UserDevice } from '@/features/devices/devices-query';
import { postClip } from '@/features/sync/lib/post-clip';
import { MAX_CLIP_CONTENT_LENGTH, type OutgoingClip } from '@/features/sync/lib/sync-protocol';
import { useSyncStore } from '@/features/sync/sync-store';
import { prepareOutgoingClip } from '@/features/sync-encryption/lib/encrypt-synced-clips';
import { useToastStore } from '@/features/toast/toast-store';
import { describeSendTarget } from './lib/describe-send-target';
import type { SendOutcome } from './lib/send-outcome';

/**
 * Sends text to the chosen devices, or to all of the user's other devices when
 * none are chosen, saves it in this phone's history and confirms with a toast.
 * It goes over the sync socket when that is live, and over HTTP otherwise.
 */
export async function sendAndSaveClip(
	text: string,
	chosenDevices: UserDevice[],
	sessionToken: string,
): Promise<SendOutcome> {
	if (text.length > MAX_CLIP_CONTENT_LENGTH) return 'too-long';
	const outgoing = prepareOutgoingClip(text);
	if (!outgoing) return 'encryption-not-ready';

	const toDeviceIds = chosenDevices.map((device) => device.id);
	const clip: OutgoingClip = {
		...outgoing,
		toDeviceIds: toDeviceIds.length > 0 ? toDeviceIds : undefined,
	};
	const wasSentLive = useSyncStore.getState().sendClip(clip);
	const outcome = wasSentLive ? 'sent' : await postClip(sessionToken, clip);
	if (outcome !== 'sent') return outcome;

	await useClipStore.getState().addSentClip(text);
	const target = describeSendTarget(chosenDevices.map((device) => device.name));
	useToastStore.getState().showToast({ title: `Sent to ${target}`, message: text });
	return 'sent';
}
