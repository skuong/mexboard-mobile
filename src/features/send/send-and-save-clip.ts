import { useClipStore } from '@/features/clipboard/clip-store';
import type { UserDevice } from '@/features/devices/devices-query';
import { useSyncStore } from '@/features/sync/sync-store';
import { prepareOutgoingClip } from '@/features/sync-encryption/lib/encrypt-synced-clips';
import { useToastStore } from '@/features/toast/toast-store';
import { describeSendTarget } from './lib/describe-send-target';

/**
 * Sends text to the chosen devices, or to all of the user's other devices when
 * none are chosen, saves it in this phone's history and confirms with a toast.
 * Returns false when nothing was sent: no live connection, or encryption isn't
 * ready (the setting is unknown, this phone waits for approval, or encryption
 * was turned off on another device and not yet here).
 */
export async function sendAndSaveClip(text: string, chosenDevices: UserDevice[]): Promise<boolean> {
	const outgoing = prepareOutgoingClip(text);
	if (!outgoing) return false;
	const toDeviceIds = chosenDevices.map((device) => device.id);
	const wasSent = useSyncStore.getState().sendClip({
		...outgoing,
		toDeviceIds: toDeviceIds.length > 0 ? toDeviceIds : undefined,
	});
	if (!wasSent) return false;

	await useClipStore.getState().addSentClip(text);
	const target = describeSendTarget(chosenDevices.map((device) => device.name));
	useToastStore.getState().showToast({ title: `Sent to ${target}`, message: text });
	return true;
}
