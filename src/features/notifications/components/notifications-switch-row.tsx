import { Bell } from 'lucide-react-native';
import { Alert, Linking } from 'react-native';
import { requestPushToken } from '@/features/notifications/lib/request-push-token';
import { SettingsSwitchRow } from '@/features/settings/components/settings-switch-row';
import { useSettingsStore } from '@/features/settings/settings-store';

/** Turning it on asks for notification permission, and explains if it's refused. */
export function NotificationsSwitchRow() {
	const notificationsEnabled = useSettingsStore((state) => state.notificationsEnabled);
	const setNotificationsEnabled = useSettingsStore((state) => state.setNotificationsEnabled);

	const onValueChange = async (enabled: boolean) => {
		if (!enabled) {
			setNotificationsEnabled(false);
			return;
		}

		const result = await requestPushToken();
		if (result.status === 'granted') {
			setNotificationsEnabled(true);
		} else if (result.status === 'denied') {
			Alert.alert('Notifications are off', 'Allow notifications for Mexboard in Settings.', [
				{ text: 'Not now', style: 'cancel' },
				{ text: 'Open Settings', onPress: () => Linking.openSettings() },
			]);
		} else {
			Alert.alert("Notifications aren't available", result.reason);
		}
	};

	return (
		<SettingsSwitchRow
			icon={Bell}
			label="Notify when the app is closed"
			value={notificationsEnabled}
			onValueChange={onValueChange}
		/>
	);
}
