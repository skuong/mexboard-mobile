import { ScrollView, View } from 'react-native';
import type { UserDevice } from '@/features/devices/devices-query';
import { useOtherDevices } from '@/features/devices/hooks/use-other-devices';
import { FilesEncryptedNote } from '@/features/file-transfers/components/files-encrypted-note';
import { FilesToSendList } from '@/features/file-transfers/components/files-to-send-list';
import { SendFilesFooter } from './send-files-footer';
import { SendToList } from './send-to-list';

const describeWhyItCantReceiveFiles = (device: UserDevice) =>
	device.canReceiveFiles ? null : 'Update Mexboard on it to receive files';

/** The files to send, the devices that get them, and the Send button. */
export function PickAndSendFiles() {
	const { otherDevices } = useOtherDevices();
	const receivingCount = otherDevices.filter((device) => device.canReceiveFiles).length;

	return (
		<View className="flex-1">
			<ScrollView className="flex-1" contentContainerClassName="pb-4">
				<FilesToSendList isLocked={false} />
				<SendToList
					devices={otherDevices}
					getUnavailableReason={describeWhyItCantReceiveFiles}
					allDevicesDetails={`${receivingCount} that can receive files`}
				/>
				<FilesEncryptedNote />
			</ScrollView>
			<SendFilesFooter />
		</View>
	);
}
