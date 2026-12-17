import clsx from 'clsx';
import { KeyRound } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { useThemeColors } from '@/theme/use-theme-colors';
import type { DeviceSyncKey, UserDevice } from '../devices-query';
import { useShowsSyncKeys } from '../hooks/use-shows-sync-keys';
import { describeLastSeen } from '../lib/describe-last-seen';

const KEY_LABELS: Record<DeviceSyncKey, string> = {
	current: 'Has the key',
	old: 'Old key',
	none: 'No key',
	unknown: 'Update to check',
};

type DeviceFactsProps = {
	device: Pick<UserDevice, 'isConnected' | 'lastSeenAt' | 'syncKey'>;
};

/**
 * Whether the device is connected (a filled dot) or when it was seen, and which
 * key it holds. The key is left out while encryption is off or not known yet.
 */
export function DeviceFacts({ device }: DeviceFactsProps) {
	const colors = useThemeColors();
	const showsKey = useShowsSyncKeys();
	const hasKey = device.syncKey === 'current';
	const isKeyMissing = device.syncKey === 'none' || device.syncKey === 'unknown';

	return (
		<View className="mt-1 flex-row flex-wrap items-center gap-x-3.5 gap-y-1">
			<View className="flex-row items-center gap-1.5">
				<View
					className={clsx(
						'size-[7px] rounded-full',
						device.isConnected ? 'bg-foreground' : 'border-[1.5px] border-muted',
					)}
				/>
				<Text
					className={clsx('text-[13px]', device.isConnected ? 'text-foreground' : 'text-muted')}
				>
					{device.isConnected ? 'Connected' : describeLastSeen(device.lastSeenAt)}
				</Text>
			</View>
			{showsKey && (
				<View className="flex-row items-center gap-1.5">
					<KeyRound
						size={14}
						strokeWidth={1.8}
						color={hasKey ? colors.foreground : isKeyMissing ? colors.subtle : colors.muted}
					/>
					<Text
						className={clsx(
							'text-[13px]',
							hasKey ? 'text-foreground' : isKeyMissing ? 'text-subtle' : 'text-muted',
						)}
					>
						{KEY_LABELS[device.syncKey]}
					</Text>
				</View>
			)}
		</View>
	);
}
