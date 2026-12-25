import { ScrollView, View } from 'react-native';
import { FilesToSendList } from '@/features/file-transfers/components/files-to-send-list';
import { OutgoingTransferProgress } from '@/features/file-transfers/components/outgoing-transfer-progress';
import { TransferFooter } from './transfer-footer';

/** Files on their way or already sent, with their progress. */
export function FileTransferView({ transferId }: { transferId: string }) {
	return (
		<View className="flex-1">
			<ScrollView className="flex-1" contentContainerClassName="pb-4">
				<OutgoingTransferProgress transferId={transferId} />
				<FilesToSendList isLocked />
			</ScrollView>
			<TransferFooter transferId={transferId} />
		</View>
	);
}
