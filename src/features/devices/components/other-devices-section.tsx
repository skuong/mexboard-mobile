import { Laptop } from 'lucide-react-native';
import { ActivityIndicator, Text, View } from 'react-native';
import { SectionLabel } from '@/components/section-label';
import { SettingsGroup } from '@/features/settings/components/settings-group';
import { useThemeColors } from '@/theme/use-theme-colors';
import type { DeviceList } from '../hooks/use-device-list';
import { DeviceRow } from './device-row';
import { DeviceTile } from './device-tile';
import { RemoveDeviceButton } from './remove-device-button';

type OtherDevicesSectionProps = Pick<DeviceList, 'otherDevices' | 'isLoading' | 'hasError'>;

/** The user's other phones and computers, or why there are none to show. */
export function OtherDevicesSection({
	otherDevices,
	isLoading,
	hasError,
}: OtherDevicesSectionProps) {
	const colors = useThemeColors();

	if (otherDevices.length > 0) {
		return (
			<SettingsGroup title="Other devices">
				{otherDevices.map((device) => (
					<DeviceRow
						key={device.id}
						device={device}
						accessory={<RemoveDeviceButton device={device} />}
					/>
				))}
			</SettingsGroup>
		);
	}

	return (
		<View>
			<SectionLabel>Other devices</SectionLabel>
			{isLoading ? (
				<ActivityIndicator color={colors.muted} className="py-6" />
			) : hasError ? (
				<Text className="mx-0.5 text-[14px] leading-5 text-muted">
					Couldn't load your devices. Pull down to try again.
				</Text>
			) : (
				<View className="items-center gap-1 rounded-2xl border border-dashed border-border-strong px-4 py-5">
					<DeviceTile icon={Laptop} />
					<Text className="mt-2 text-[15px] font-semibold text-foreground">
						No other devices yet
					</Text>
					<Text className="text-center text-[13px] leading-5 text-muted">
						Sign in to Mexboard on your computer to send clips between it and this phone.
					</Text>
				</View>
			)}
		</View>
	);
}
