import { RefreshControl, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TabScreen } from '@/components/tab-screen';
import { SettingsGroup } from '@/features/settings/components/settings-group';
import { useThemeColors } from '@/theme/use-theme-colors';
import { useDeviceList } from '../hooks/use-device-list';
import { useIsEncryptionOn } from '../hooks/use-is-encryption-on';
import { DeviceRow } from './device-row';
import { EncryptionSummaryCard } from './encryption-summary-card';
import { KeyRequestSection } from './key-request-section';
import { OtherDevicesSection } from './other-devices-section';

/** The user's phones and computers: which are connected and which hold the sync key. */
export function AccountDevices() {
	const insets = useSafeAreaInsets();
	const colors = useThemeColors();
	const deviceList = useDeviceList();
	const isEncryptionOn = useIsEncryptionOn();
	const { thisPhone, otherDevices } = deviceList;

	return (
		<TabScreen
			title="Devices"
			refreshControl={
				<RefreshControl
					refreshing={deviceList.isRefreshing}
					onRefresh={deviceList.refresh}
					tintColor={colors.muted}
					progressViewOffset={insets.top}
				/>
			}
		>
			<EncryptionSummaryCard devices={[thisPhone, ...otherDevices]} />
			<KeyRequestSection />

			<SettingsGroup title="This phone">
				<DeviceRow device={thisPhone} isThisPhone />
			</SettingsGroup>

			<OtherDevicesSection {...deviceList} />

			{isEncryptionOn && otherDevices.length > 0 && (
				<Text className="mx-0.5 mt-2.5 text-[13.5px] leading-5 text-muted">
					To add a device, sign in to Mexboard on it, then approve it here.
				</Text>
			)}
		</TabScreen>
	);
}
