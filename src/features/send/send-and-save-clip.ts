import { useClipStore } from '@/features/clipboard/clip-store';
import { useSyncStore } from '@/features/sync/sync-store';
import { prepareOutgoingClip } from '@/features/sync-encryption/lib/encrypt-synced-clips';
import { useToastStore } from '@/features/toast/toast-store';

/**
 * Sends text to the user's other devices, saves it in this phone's history and confirms
 * with a toast. Returns false when nothing was sent: no live connection, or encryption
 * isn't ready (the setting is unknown, this phone waits for approval, or encryption
 * was turned off on another device and not yet here).
 */
export async function sendAndSaveClip(text: string): Promise<boolean> {
	const outgoing = prepareOutgoingClip(text);
	if (!outgoing) return false;
	const wasSent = useSyncStore.getState().sendClip(outgoing.content, outgoing.encrypted);
	if (!wasSent) return false;

	await useClipStore.getState().addSentClip(text);
	useToastStore.getState().showToast({ title: 'Sent to your devices', message: text });
	return true;
}
