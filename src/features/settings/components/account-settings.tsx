import { TabScreen } from '@/components/tab-screen';
import { DeleteAccountRow } from '@/features/account-deletion/components/delete-account-row';
import { UsageSettingsGroup } from '@/features/plan-usage/components/usage-settings-group';
import { QuickSendSettingsGroup } from '@/features/quick-send/components/quick-send-settings-group';
import { EncryptionSettingsRow } from '@/features/sync-encryption/components/encryption-settings-row';
import { KeyRequestBanner } from '@/features/sync-encryption/components/key-request-banner';
import { AboutSettingsGroup } from './about-settings-group';
import { ClearHistoryRow } from './clear-history-row';
import { ManageSubscriptionRow } from './manage-subscription-row';
import { ProfileCard } from './profile-card';
import { ReceivingSettingsGroup } from './receiving-settings-group';
import { SettingsGroup } from './settings-group';
import { SignOutRow } from './sign-out-row';
import { ThemePickerRow } from './theme-picker-row';

export function AccountSettings() {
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
				<DeleteAccountRow />
			</SettingsGroup>

			<AboutSettingsGroup />
		</TabScreen>
	);
}
