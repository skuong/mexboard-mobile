import { View } from 'react-native';
import { Button } from '@/components/button';
import { useFileTransferStore } from '@/features/file-transfers/file-transfer-store';
import { cancelOutgoingTransfer } from '@/features/file-transfers/lib/cancel-outgoing-transfer';
import { letGoOfFiles } from '../lib/send-sheet-files';

/** Send more files at any time; Cancel while files upload, then Take back until every device has them. */
export function TransferFooter({ transferId }: { transferId: string }) {
	const status = useFileTransferStore((state) => state.outgoing[transferId]?.status);

	const cancel = () => {
		const client = useFileTransferStore.getState().client;
		if (client) cancelOutgoingTransfer(client, transferId).catch(console.warn);
	};

	return (
		<View className="flex-row gap-2.5 pt-3">
			<Button
				label={status === 'uploading' ? 'Cancel' : 'Take back'}
				variant="secondary"
				onPress={cancel}
				className="flex-1"
			/>
			<Button label="Send more files" onPress={letGoOfFiles} className="flex-1" />
		</View>
	);
}
