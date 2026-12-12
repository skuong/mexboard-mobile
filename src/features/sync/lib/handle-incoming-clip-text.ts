import type { Clip } from '@/features/clipboard/clip';
import { useClipStore } from '@/features/clipboard/clip-store';
import { copyClipToSystemClipboard } from '@/features/clipboard/lib/copy-clip-to-system-clipboard';
import { useSettingsStore } from '@/features/settings/settings-store';
import { useToastStore } from '@/features/toast/toast-store';

async function tryAutoCopy(clip: Clip): Promise<boolean> {
	if (!useSettingsStore.getState().autoCopyIncomingClips) return false;
	try {
		await copyClipToSystemClipboard(clip);
		return true;
	} catch {
		return false;
	}
}

/**
 * Saves a clip that arrived from another device and, if enabled, copies it right away.
 * When it isn't copied (setting off, or the OS refused), the toast offers a Copy button.
 */
export async function handleIncomingClipText(text: string): Promise<void> {
	const clip = await useClipStore.getState().addClip(text, 'received');
	const { showToast } = useToastStore.getState();

	if (await tryAutoCopy(clip)) {
		showToast({ title: 'Copied from desktop', message: text });
		return;
	}

	showToast({
		title: 'New clip from desktop',
		message: text,
		action: { label: 'Copy', onPress: () => copyClipToSystemClipboard(clip) },
	});
}
