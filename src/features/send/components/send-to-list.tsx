import { MonitorSmartphone } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { SectionLabel } from '@/components/section-label';
import { ConnectionFact } from '@/features/devices/components/connection-fact';
import { getPlatformIcon } from '@/features/devices/components/device-tile';
import type { UserDevice } from '@/features/devices/devices-query';
import { toggleChosenDevice } from '../lib/toggle-chosen-device';
import { useSendSheetStore } from '../send-sheet-store';
import { NoOtherDevicesNote } from './no-other-devices-note';
import { SendToRow } from './send-to-row';

type SendToListProps = {
	devices: UserDevice[];
	/** Why a device can't be chosen, such as an app too old for files, or null when it can. */
	getUnavailableReason?: (device: UserDevice) => string | null;
	/** What All devices covers, such as "Every device that can open files". */
	allDevicesDetails: string;
};

/** "Send to": All devices first, then each of the user's other devices. */
export function SendToList({ devices, getUnavailableReason, allDevicesDetails }: SendToListProps) {
	const chosenDevices = useSendSheetStore((state) => state.chosenDevices);
	const { setChosenDevices } = useSendSheetStore.getState();
	if (devices.length === 0) return <NoOtherDevicesNote />;

	return (
		<View>
			<SectionLabel>Send to</SectionLabel>
			<View className="overflow-hidden rounded-2xl border border-border bg-surface">
				<SendToRow
					label="All devices"
					icon={MonitorSmartphone}
					details={<Text className="text-[13px] text-muted">{allDevicesDetails}</Text>}
					isChosen={chosenDevices.length === 0}
					isLast={false}
					onPress={() => setChosenDevices([])}
				/>
				{devices.map((device, index) => {
					const unavailableReason = getUnavailableReason?.(device);
					return (
						<SendToRow
							key={device.id}
							label={device.name}
							icon={getPlatformIcon(device.platform)}
							details={
								unavailableReason ? (
									<Text className="text-[13px] text-muted">{unavailableReason}</Text>
								) : (
									<ConnectionFact device={device} />
								)
							}
							isChosen={!unavailableReason && chosenDevices.some(({ id }) => id === device.id)}
							isUnavailable={!!unavailableReason}
							isLast={index === devices.length - 1}
							onPress={() => setChosenDevices(toggleChosenDevice(chosenDevices, device))}
						/>
					);
				})}
			</View>
		</View>
	);
}
