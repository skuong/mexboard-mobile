import { MonitorSmartphone } from 'lucide-react-native';
import { TabScreen } from '@/components/tab-screen';
import { SignInCard } from '@/features/auth/components/sign-in-card';
import { useIsSignedIn } from '@/features/auth/hooks/use-is-signed-in';
import { UsageSettingsGroup } from '@/features/plan-usage/components/usage-settings-group';
import { QuickSendSettingsGroup } from '@/features/quick-send/components/quick-send-settings-group';
import { AppVersionRow } from '@/features/settings/components/app-version-row';
import { ClearHistoryRow } from '@/features/settings/components/clear-history-row';
import { HapticsSwitchRow } from '@/features/settings/components/haptics-switch-row';
import { ManageSubscriptionRow } from '@/features/settings/components/manage-subscription-row';
import { ProfileCard } from '@/features/settings/components/profile-card';
import { ReceivingSettingsGroup } from '@/features/settings/components/receiving-settings-group';
import { SettingsGroup } from '@/features/settings/components/settings-group';
import { SignOutRow } from '@/features/settings/components/sign-out-row';
import { ThemePickerRow } from '@/features/settings/components/theme-picker-row';
import { EncryptionSettingsRow } from '@/features/sync-encryption/components/encryption-settings-row';
import { KeyRequestBanner } from '@/features/sync-encryption/components/key-request-banner';

/** Signed out, only the settings that do something without an account are listed. */
export default function SettingsScreen() {
	return useIsSignedIn() ? <AccountSettings /> : <SignedOutSettings />;
}

function AccountSettings() {
	return (
		<TabScreen title="Settings">
			<KeyRequestBanner />
			<ProfileCard />
			<ReceivingSettingsGroup />
			<QuickSendSettingsGroup />

			<SettingsGroup title="Privacy">
				<EncryptionSettingsRow />
			</SettingsGroup>

			<SettingsGroup title="History & look">
				<ThemePickerRow />
				<ClearHistoryRow />
			</SettingsGroup>

			<UsageSettingsGroup />

			<SettingsGroup title="Account">
				<ManageSubscriptionRow />
				<SignOutRow />
			</SettingsGroup>

			<AboutGroup />
		</TabScreen>
	);
}

function SignedOutSettings() {
	return (
		<TabScreen title="Settings">
			<SignInCard
				icon={MonitorSmartphone}
				title="You're not signed in"
				description="Sign in to send clips and files to your other devices, and to receive theirs."
			/>

			<SettingsGroup title="History & look">
				<ThemePickerRow />
				<HapticsSwitchRow />
				<ClearHistoryRow />
			</SettingsGroup>

			<QuickSendSettingsGroup />
			<AboutGroup />
		</TabScreen>
	);
}

function AboutGroup() {
	return (
		<SettingsGroup title="About">
			<AppVersionRow />
		</SettingsGroup>
	);
}
