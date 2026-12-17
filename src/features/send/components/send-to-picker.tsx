import { View } from 'react-native';
import { SectionLabel } from '@/components/section-label';
import { getPlatformIcon } from '@/features/devices/components/device-tile';
import type { UserDevice } from '@/features/devices/devices-query';
import { toggleChosenDevice } from '../lib/toggle-chosen-device';
import { DeviceChip } from './device-chip';

type SendToPickerProps = {
	devices: UserDevice[];
	/** The chosen devices; none means all devices. */
	chosenDevices: UserDevice[];
	onChange: (chosenDevices: UserDevice[]) => void;
};

/** "Send to" chips: all devices, or any mix of the user's other devices. */
export function SendToPicker({ devices, chosenDevices, onChange }: SendToPickerProps) {
	if (devices.length === 0) return null;

	return (
		<View>
			<SectionLabel>Send to</SectionLabel>
			<View className="flex-row flex-wrap gap-2">
				<DeviceChip
					label="All devices"
					isChosen={chosenDevices.length === 0}
					onPress={() => onChange([])}
				/>
				{devices.map((device) => (
					<DeviceChip
						key={device.id}
						label={device.name}
						icon={getPlatformIcon(device.platform)}
						isChosen={chosenDevices.some((chosen) => chosen.id === device.id)}
						onPress={() => onChange(toggleChosenDevice(chosenDevices, device))}
					/>
				))}
			</View>
		</View>
	);
}
