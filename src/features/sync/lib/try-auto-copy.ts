import type { Clip } from '@/features/clipboard/clip';
import { copyClipToSystemClipboard } from '@/features/clipboard/lib/copy-clip-to-system-clipboard';
import { useSettingsStore } from '@/features/settings/settings-store';

/** Copies a received clip if Auto-copy is on. False when it's off or the OS refused. */
export async function tryAutoCopy(clip: Clip): Promise<boolean> {
	if (!useSettingsStore.getState().autoCopyIncomingClips) return false;
	try {
		await copyClipToSystemClipboard(clip);
		return true;
	} catch {
		return false;
	}
}
