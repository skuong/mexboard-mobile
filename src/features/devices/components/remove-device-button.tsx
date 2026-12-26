import { Trash2 } from 'lucide-react-native';
import { ActivityIndicator } from 'react-native';
import { IconButton } from '@/components/icon-button';
import { useSyncEncryptionStore } from '@/features/sync-encryption/sync-encryption-store';
import { useThemeColors } from '@/theme/use-theme-colors';
import type { UserDevice } from '../devices-query';
import { useRemoveDevice } from '../hooks/use-remove-device';
import { confirmDeviceRemoval } from '../lib/confirm-device-removal';
import { mayHoldCurrentKey } from '../lib/may-hold-current-key';

export function RemoveDeviceButton({ device }: { device: UserDevice }) {
	const colors = useThemeColors();
	const account = useSyncEncryptionStore((state) => state.account);
	const { mutate: removeDevice, isPending } = useRemoveDevice();

	if (isPending) return <ActivityIndicator color={colors.muted} className="size-8" />;

	return (
		<IconButton
			icon={Trash2}
			shape="circle"
			accessibilityLabel={`Remove ${device.name}`}
			onPress={() =>
				confirmDeviceRemoval({
					deviceName: device.name,
					offersNewKey: mayHoldCurrentKey(device, account),
					onRemove: ({ makesNewKey }) => removeDevice({ device, makesNewKey }),
				})
			}
		/>
	);
}
