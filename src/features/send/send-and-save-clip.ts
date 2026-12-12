import { useClipStore } from '@/features/clipboard/clip-store';
import { useSyncStore } from '@/features/sync/sync-store';
import { useToastStore } from '@/features/toast/toast-store';

/**
 * Sends text to the user's other devices, saves it in this phone's history and confirms
 * with a toast. Returns false when there's no live connection, so nothing was sent.
 */
export async function sendAndSaveClip(text: string): Promise<boolean> {
	const wasSent = useSyncStore.getState().sendClip(text);
	if (!wasSent) return false;

	await useClipStore.getState().addSentClip(text);
	useToastStore.getState().showToast({ title: 'Sent to your devices', message: text });
	return true;
}
