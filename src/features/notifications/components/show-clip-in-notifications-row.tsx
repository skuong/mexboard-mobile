import { Eye } from 'lucide-react-native';
import { SettingsSwitchRow } from '@/features/settings/components/settings-switch-row';
import { useSettingsStore } from '@/features/settings/settings-store';

/** Only shown while notifications are on. */
export function ShowClipInNotificationsRow() {
	const notificationsEnabled = useSettingsStore((state) => state.notificationsEnabled);
	const showClipInNotifications = useSettingsStore((state) => state.showClipInNotifications);
	const setShowClipInNotifications = useSettingsStore((state) => state.setShowClipInNotifications);

	if (!notificationsEnabled) return null;

	return (
		<SettingsSwitchRow
			icon={Eye}
			label="Show clip in notifications"
			value={showClipInNotifications}
			onValueChange={setShowClipInNotifications}
		/>
	);
}
