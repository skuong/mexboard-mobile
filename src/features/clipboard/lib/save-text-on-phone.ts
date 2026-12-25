import { useClipStore } from '@/features/clipboard/clip-store';
import { useToastStore } from '@/features/toast/toast-store';

/**
 * Saves text as a clip on this phone, without sending it anywhere, and confirms with a toast.
 * Text that is already a clip is left as it is, so a received clip keeps its sender.
 */
export async function saveTextOnPhone(text: string): Promise<void> {
	const { clips, addSavedClip } = useClipStore.getState();
	const { showToast } = useToastStore.getState();

	if (text.trim() === '') {
		showToast({ title: 'Nothing to save', message: 'Copy some text first.' });
		return;
	}
	if (clips.some((clip) => clip.content === text)) {
		showToast({ title: 'Already in your Inbox', message: text });
		return;
	}
	await addSavedClip(text);
	showToast({ title: 'Saved on this phone', message: text });
}
