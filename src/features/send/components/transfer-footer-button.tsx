import { View } from 'react-native';
import { Button } from '@/components/button';
import { useFileTransferStore } from '@/features/file-transfers/file-transfer-store';
import { cancelOutgoingTransfer } from '@/features/file-transfers/lib/cancel-outgoing-transfer';

/** Cancel while files upload, then Take back until every device has them. */
export function TransferFooterButton({ transferId }: { transferId: string }) {
	const status = useFileTransferStore((state) => state.outgoing[transferId]?.status);
	if (status !== 'uploading' && status !== 'sent') return null;

	const onPress = () => {
		const client = useFileTransferStore.getState().client;
		if (client) cancelOutgoingTransfer(client, transferId).catch(console.warn);
	};

	return (
		<View className="pt-3">
			<Button
				label={status === 'uploading' ? 'Cancel' : 'Take back'}
				variant="secondary"
				onPress={onPress}
			/>
		</View>
	);
}
