import * as Haptics from 'expo-haptics';
import { useSettingsStore } from '@/features/settings/settings-store';
import { useToastStore } from '@/features/toast/toast-store';
import { sendRemoteCommand } from './remote-commands';
import type { RemoteCommand } from './remote-messages';

/** Moves the deck, with a tap felt in the hand, or says why it couldn't. */
export function pressRemoteButton(command: RemoteCommand) {
	if (!sendRemoteCommand(command)) {
		useToastStore.getState().showToast({
			title: "The remote isn't connected",
			message: 'Check that the phone is online and Mexboard is open.',
		});
		return;
	}
	if (useSettingsStore.getState().hapticsEnabled) {
		Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
	}
}
