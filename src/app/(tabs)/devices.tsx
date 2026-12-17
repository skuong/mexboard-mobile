import { RefreshControl, ScrollView, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DeviceRow } from '@/features/devices/components/device-row';
import { EncryptionSummaryCard } from '@/features/devices/components/encryption-summary-card';
import { KeyRequestSection } from '@/features/devices/components/key-request-section';
import { OtherDevicesSection } from '@/features/devices/components/other-devices-section';
import { useDeviceList } from '@/features/devices/hooks/use-device-list';
import { useIsEncryptionOn } from '@/features/devices/hooks/use-is-encryption-on';
import { SettingsGroup } from '@/features/settings/components/settings-group';
import { useThemeColors } from '@/theme/use-theme-colors';

/** The user's phones and computers: which are connected and which hold the sync key. */
export default function DevicesScreen() {
	const insets = useSafeAreaInsets();
	const colors = useThemeColors();
	const deviceList = useDeviceList();
	const isEncryptionOn = useIsEncryptionOn();
	const { thisPhone, otherDevices } = deviceList;

	return (
		<ScrollView
			className="flex-1 bg-background"
			contentContainerClassName="px-5 pb-10"
			contentContainerStyle={{ paddingTop: insets.top + 14 }}
			refreshControl={
				<RefreshControl
					refreshing={deviceList.isRefreshing}
					onRefresh={deviceList.refresh}
					tintColor={colors.muted}
					progressViewOffset={insets.top}
				/>
			}
		>
			<Text className="mb-4 mt-1 text-[34px] font-semibold tracking-tight text-foreground">
				Devices
			</Text>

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
		</ScrollView>
	);
}
