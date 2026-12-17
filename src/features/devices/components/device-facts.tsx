import { View } from 'react-native';
import type { UserDevice } from '../devices-query';
import { useIsEncryptionOn } from '../hooks/use-is-encryption-on';
import { ConnectionFact } from './connection-fact';
import { KeyStateFact } from './key-state-fact';

type DeviceFactsProps = {
	device: Pick<UserDevice, 'isConnected' | 'lastSeenAt' | 'syncKeyState'>;
};

/**
 * Whether the device is connected, and which key it holds. The key is left
 * out while encryption is off or not known yet.
 */
export function DeviceFacts({ device }: DeviceFactsProps) {
	const isEncryptionOn = useIsEncryptionOn();

	return (
		<View className="mt-1 flex-row flex-wrap items-center gap-x-3.5 gap-y-1">
			<ConnectionFact device={device} />
			{isEncryptionOn && <KeyStateFact keyState={device.syncKeyState} />}
		</View>
	);
}
