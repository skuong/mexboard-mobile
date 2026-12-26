import { router } from 'expo-router';
import { View } from 'react-native';
import { Button } from '@/components/button';
import { useFileTransferStore } from '@/features/file-transfers/file-transfer-store';
import { cancelOutgoingTransfer } from '@/features/file-transfers/lib/cancel-outgoing-transfer';
import { letGoOfFiles } from '../lib/send-sheet-files';

/** Cancel or more files while a transfer uploads, then Done, or Take back until every device has it. */
export function TransferFooter({ transferId }: { transferId: string }) {
	const transfer = useFileTransferStore((state) => state.outgoing[transferId]);
	const isSent = transfer?.status === 'sent';
	const isDoneOnEveryDevice =
		isSent && Object.keys(transfer.deliveries).length === transfer.toDeviceIds.length;

	const cancel = () => {
		const client = useFileTransferStore.getState().client;
		if (client) cancelOutgoingTransfer(client, transferId).catch(console.warn);
	};

	return (
		<View className="flex-row gap-2.5 pt-3">
			{!isDoneOnEveryDevice && (
				<Button
					label={isSent ? 'Take back' : 'Cancel'}
					variant="secondary"
					onPress={cancel}
					className="flex-1"
				/>
			)}
			{isSent ? (
				<Button label="Done" onPress={router.back} className="flex-1" />
			) : (
				<Button label="Send more files" onPress={letGoOfFiles} className="flex-1" />
			)}
		</View>
	);
}
