import { Alert } from 'react-native';
import { useToastStore } from '@/features/toast/toast-store';

/** Asks before a change that affects every device, then runs it and reports a failure. */
export function confirmEncryptionChange(
	title: string,
	message: string,
	label: string,
	change: () => Promise<void>,
) {
	Alert.alert(title, message, [
		{ text: 'Cancel', style: 'cancel' },
		{
			text: label,
			style: 'destructive',
			onPress: () =>
				change().catch((error: unknown) =>
					useToastStore.getState().showToast({
						title: "That didn't work",
						message: error instanceof Error ? error.message : undefined,
					}),
				),
		},
	]);
}
