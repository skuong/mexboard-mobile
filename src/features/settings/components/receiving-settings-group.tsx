import { Download, Zap } from 'lucide-react-native';
import { NotificationsSwitchRow } from '@/features/notifications/components/notifications-switch-row';
import { ShowClipInNotificationsRow } from '@/features/notifications/components/show-clip-in-notifications-row';
import { HapticsSwitchRow } from '@/features/settings/components/haptics-switch-row';
import { SettingsGroup } from '@/features/settings/components/settings-group';
import { SettingsSwitchRow } from '@/features/settings/components/settings-switch-row';
import { useSettingsStore } from '@/features/settings/settings-store';

/** What happens when clips and files arrive from the account's other devices. */
export function ReceivingSettingsGroup() {
	const settings = useSettingsStore();

	return (
		<SettingsGroup title="Receiving">
			<SettingsSwitchRow
				icon={Zap}
				label="Auto-copy incoming clips"
				value={settings.autoCopyIncomingClips}
				onValueChange={settings.setAutoCopyIncomingClips}
			/>
			<HapticsSwitchRow />
			<SettingsSwitchRow
				icon={Download}
				label="Download files under 25 MB"
				value={settings.autoDownloadSmallFiles}
				onValueChange={settings.setAutoDownloadSmallFiles}
			/>
			<NotificationsSwitchRow />
			<ShowClipInNotificationsRow />
		</SettingsGroup>
	);
}
