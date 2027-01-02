import { MonitorSmartphone } from 'lucide-react-native';
import { TabScreen } from '@/components/tab-screen';
import { SignInCard } from '@/features/auth/components/sign-in-card';
import { QuickSendSettingsGroup } from '@/features/quick-send/components/quick-send-settings-group';
import { AboutSettingsGroup } from './about-settings-group';
import { ClearHistoryRow } from './clear-history-row';
import { HapticsSwitchRow } from './haptics-switch-row';
import { SettingsGroup } from './settings-group';
import { ThemePickerRow } from './theme-picker-row';

export function SignedOutSettings() {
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
			<AboutSettingsGroup />
		</TabScreen>
	);
}
