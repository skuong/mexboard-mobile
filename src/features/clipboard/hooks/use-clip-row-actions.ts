import * as Haptics from 'expo-haptics';
import type { Clip } from '@/features/clipboard/clip';
import { useClipStore } from '@/features/clipboard/clip-store';
import { useToastStore } from '@/features/toast/toast-store';

/** Pin and delete for a clip in the list. Both change this phone only. */
export function useClipRowActions(clip: Clip) {
	const setPinned = useClipStore((state) => state.setPinned);
	const removeClip = useClipStore((state) => state.removeClip);
	const restoreClip = useClipStore((state) => state.restoreClip);
	const showToast = useToastStore((state) => state.showToast);

	const togglePin = async () => {
		Haptics.selectionAsync();
		await setPinned(clip.id, !clip.isPinned);
	};

	const deleteWithUndo = async () => {
		Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
		await removeClip(clip.id);
		showToast({
			title: 'Clip deleted',
			action: { label: 'Undo', onPress: () => restoreClip(clip) },
		});
	};

	return { togglePin, deleteWithUndo };
}
