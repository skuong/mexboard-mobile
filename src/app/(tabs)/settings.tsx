import { Download, Vibrate, Zap } from 'lucide-react-native';
import { ScrollView, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NotificationsSwitchRow } from '@/features/notifications/components/notifications-switch-row';
import { ShowClipInNotificationsRow } from '@/features/notifications/components/show-clip-in-notifications-row';
import { QuickSendSettingsGroup } from '@/features/quick-send/components/quick-send-settings-group';
import { AppVersionRow } from '@/features/settings/components/app-version-row';
import { ClearHistoryRow } from '@/features/settings/components/clear-history-row';
import { ManageSubscriptionRow } from '@/features/settings/components/manage-subscription-row';
import { ProfileCard } from '@/features/settings/components/profile-card';
import { SettingsGroup } from '@/features/settings/components/settings-group';
import { SettingsSwitchRow } from '@/features/settings/components/settings-switch-row';
import { SignOutRow } from '@/features/settings/components/sign-out-row';
import { ThemePickerRow } from '@/features/settings/components/theme-picker-row';
import { useSettingsStore } from '@/features/settings/settings-store';
import { EncryptionSettingsRow } from '@/features/sync-encryption/components/encryption-settings-row';
import { KeyRequestBanner } from '@/features/sync-encryption/components/key-request-banner';

export default function SettingsScreen() {
	const insets = useSafeAreaInsets();
	const settings = useSettingsStore();

	return (
		<ScrollView
			className="flex-1 bg-background"
			contentContainerClassName="px-5 pb-10"
			contentContainerStyle={{ paddingTop: insets.top + 14 }}
		>
			<Text className="mb-4 mt-1 text-[34px] font-semibold tracking-tight text-foreground">
				Settings
			</Text>

			<KeyRequestBanner />

			<ProfileCard />

			<SettingsGroup title="Receiving">
				<SettingsSwitchRow
					icon={Zap}
					label="Auto-copy incoming clips"
					value={settings.autoCopyIncomingClips}
					onValueChange={settings.setAutoCopyIncomingClips}
				/>
				<SettingsSwitchRow
					icon={Vibrate}
					label="Haptics"
					value={settings.hapticsEnabled}
					onValueChange={settings.setHapticsEnabled}
				/>
				<SettingsSwitchRow
					icon={Download}
					label="Download files under 25 MB"
					value={settings.autoDownloadSmallFiles}
					onValueChange={settings.setAutoDownloadSmallFiles}
				/>
				<NotificationsSwitchRow />
				<ShowClipInNotificationsRow />
			</SettingsGroup>

			<QuickSendSettingsGroup />

			<SettingsGroup title="Privacy">
				<EncryptionSettingsRow />
			</SettingsGroup>

			<SettingsGroup title="History & look">
				<ThemePickerRow />
				<ClearHistoryRow />
			</SettingsGroup>

			<SettingsGroup title="Account">
				<ManageSubscriptionRow />
				<SignOutRow />
			</SettingsGroup>

			<SettingsGroup title="About">
				<AppVersionRow />
			</SettingsGroup>
		</ScrollView>
	);
}
