import clsx from 'clsx';
import { Text, View } from 'react-native';
import type { UserDevice } from '../devices-query';
import { describeLastSeen } from '../lib/describe-last-seen';

type ConnectionFactProps = {
	device: Pick<UserDevice, 'isConnected' | 'lastSeenAt'>;
};

/** A filled dot and "Connected", or a hollow dot and when the device was last seen. */
export function ConnectionFact({ device }: ConnectionFactProps) {
	return (
		<View className="flex-row items-center gap-1.5">
			<View
				className={clsx(
					'size-[7px] rounded-full',
					device.isConnected ? 'bg-foreground' : 'border-[1.5px] border-muted',
				)}
			/>
			<Text className={clsx('text-[13px]', device.isConnected ? 'text-foreground' : 'text-muted')}>
				{device.isConnected ? 'Connected' : describeLastSeen(device.lastSeenAt)}
			</Text>
		</View>
	);
}
