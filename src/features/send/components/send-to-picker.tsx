import { View } from 'react-native';
import { SectionLabel } from '@/components/section-label';
import { getPlatformIcon } from '@/features/devices/components/device-tile';
import type { UserDevice } from '@/features/devices/devices-query';
import { toggleChosenDevice } from '../lib/toggle-chosen-device';
import { DeviceChip } from './device-chip';

type SendToPickerProps = {
	devices: UserDevice[];
	/** The chosen device ids; empty means all devices. */
	chosenDeviceIds: string[];
	onChange: (chosenDeviceIds: string[]) => void;
};

/** "Send to" chips: all devices, or any mix of the user's other devices. */
export function SendToPicker({ devices, chosenDeviceIds, onChange }: SendToPickerProps) {
	if (devices.length === 0) return null;

	return (
		<View>
			<SectionLabel>Send to</SectionLabel>
			<View className="flex-row flex-wrap gap-2">
				<DeviceChip
					label="All devices"
					isChosen={chosenDeviceIds.length === 0}
					onPress={() => onChange([])}
				/>
				{devices.map((device) => (
					<DeviceChip
						key={device.id}
						label={device.name}
						icon={getPlatformIcon(device.platform)}
						isChosen={chosenDeviceIds.includes(device.id)}
						onPress={() => onChange(toggleChosenDevice(chosenDeviceIds, device.id))}
					/>
				))}
			</View>
		</View>
	);
}
