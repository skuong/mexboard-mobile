import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import type { Clip } from '@/features/clipboard/clip';
import { useClipStore } from '@/features/clipboard/clip-store';
import { useSettingsStore } from '@/features/settings/settings-store';

/** Writes the clip to the phone's clipboard and remembers it as the last copied clip. */
export async function copyClipToSystemClipboard(clip: Clip): Promise<void> {
	await Clipboard.setStringAsync(clip.content);
	useClipStore.getState().markCopied(clip.id);

	if (useSettingsStore.getState().hapticsEnabled) {
		await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
	}
}
