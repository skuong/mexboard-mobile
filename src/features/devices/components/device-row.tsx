import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import type { UserDevice } from '../devices-query';
import { DeviceFacts } from './device-facts';
import { DeviceTile, getPlatformIcon } from './device-tile';

type DeviceRowProps = {
	device: Pick<UserDevice, 'name' | 'platform' | 'isConnected' | 'lastSeenAt' | 'syncKeyState'>;
	isThisPhone?: boolean;
	/** Shown on the right, such as a button. */
	accessory?: ReactNode;
};

export function DeviceRow({ device, isThisPhone = false, accessory }: DeviceRowProps) {
	return (
		<View className="flex-row items-center gap-3 px-3.5 py-3">
			<DeviceTile icon={getPlatformIcon(device.platform)} />
			<View className="min-w-0 flex-1">
				<View className="flex-row items-center gap-2">
					<Text numberOfLines={1} className="shrink text-[15px] font-medium text-foreground">
						{device.name}
					</Text>
					{isThisPhone && (
						<Text className="rounded-full border border-border-strong px-1.5 py-0.5 text-[11px] font-semibold text-muted">
							This phone
						</Text>
					)}
				</View>
				<DeviceFacts device={device} />
			</View>
			{accessory}
		</View>
	);
}
