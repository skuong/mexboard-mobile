import { useNetworkState } from 'expo-network';
import { useOtherDevices } from '@/features/devices/hooks/use-other-devices';
import { useSyncEncryptionStatus } from '@/features/sync-encryption/hooks/use-sync-encryption-status';
import { type FileSendBlock, findFileSendBlock } from '../lib/find-file-send-block';

/** What stops this phone from sending files right now, or null when nothing does. */
export function useFileSendBlock(): FileSendBlock | null {
	const { isConnected } = useNetworkState();
	const { state: encryption } = useSyncEncryptionStatus();
	const { otherDevices, isLoaded } = useOtherDevices();

	return findFileSendBlock({
		isOffline: isConnected === false,
		encryption,
		hasNoOtherDevice: isLoaded && otherDevices.length === 0,
	});
}
