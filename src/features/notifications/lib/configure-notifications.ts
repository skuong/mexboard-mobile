import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

/** Must match CLIP_NOTIFICATION_CATEGORY on the server. */
export const CLIP_NOTIFICATION_CATEGORY = 'clip';
export const COPY_CLIP_ACTION = 'copy';

/**
 * Run once at startup. Adds the "Copy" button to clip notifications and, on Android,
 * the channel they're delivered on.
 */
export async function configureNotifications() {
	// The server only pushes to devices that aren't connected, so a push that arrives while
	// the app is open is stale: keep it in the notification list without a banner.
	Notifications.setNotificationHandler({
		handleNotification: async () => ({
			shouldShowBanner: false,
			shouldShowList: true,
			shouldPlaySound: false,
			shouldSetBadge: false,
		}),
	});

	await Notifications.setNotificationCategoryAsync(CLIP_NOTIFICATION_CATEGORY, [
		{
			identifier: COPY_CLIP_ACTION,
			buttonTitle: 'Copy',
			// The clipboard can only be written reliably while the app is in front.
			options: { opensAppToForeground: true },
		},
	]);

	if (Platform.OS === 'android') {
		// Expo delivers pushes without a channelId to the "default" channel.
		await Notifications.setNotificationChannelAsync('default', {
			name: 'Clips',
			importance: Notifications.AndroidImportance.HIGH,
		});
	}
}
