import { ScrollView, View } from 'react-native';
import type { UserDevice } from '@/features/devices/devices-query';
import { useOtherDevices } from '@/features/devices/hooks/use-other-devices';
import { FilesEncryptedNote } from '@/features/file-transfers/components/files-encrypted-note';
import { FilesToSendList } from '@/features/file-transfers/components/files-to-send-list';
import { OutgoingTransferProgress } from '@/features/file-transfers/components/outgoing-transfer-progress';
import { useSendFiles } from '@/features/file-transfers/hooks/use-send-files';
import { checkFilesToSend } from '@/features/file-transfers/lib/check-files-to-send';
import { chooseFileRecipients } from '../lib/choose-file-recipients';
import { describeSendTarget } from '../lib/describe-send-target';
import { useSendSheetStore } from '../send-sheet-store';
import { SendButton } from './send-button';
import { SendToList } from './send-to-list';
import { TransferFooterButton } from './transfer-footer-button';

const describeWhyItCantReceiveFiles = (device: UserDevice) =>
	device.canReceiveFiles ? null : 'Update Mexboard on it to receive files';

/** The Send sheet's Files tab: the files, who gets them, then the upload's progress. */
export function SendFilesTab() {
	const otherDevices = useOtherDevices();
	const chosenDevices = useSendSheetStore((state) => state.chosenDevices);
	const recipients = chooseFileRecipients(chosenDevices, otherDevices);
	const { files, send, transferId, isStarting, error } = useSendFiles(recipients);
	const canSend = files.length > 0 && !checkFilesToSend(files) && recipients.length > 0;
	const receivingCount = otherDevices.filter((device) => device.canReceiveFiles).length;
	const target = describeSendTarget(chosenDevices.map((device) => device.name));

	return (
		<View className="flex-1">
			<ScrollView className="flex-1" contentContainerClassName="pb-4">
				{transferId && <OutgoingTransferProgress transferId={transferId} />}
				<FilesToSendList isLocked={!!transferId} />
				{!transferId && (
					<SendToList
						devices={otherDevices}
						getUnavailableReason={describeWhyItCantReceiveFiles}
						allDevicesDetails={`${receivingCount} that can receive files`}
					/>
				)}
				{!transferId && <FilesEncryptedNote />}
			</ScrollView>
			{transferId ? (
				<TransferFooterButton transferId={transferId} />
			) : (
				<SendButton
					target={target}
					onPress={send}
					isSending={isStarting}
					disabled={!canSend}
					failure={error ? { isOffline: false, message: error } : null}
				/>
			)}
		</View>
	);
}
