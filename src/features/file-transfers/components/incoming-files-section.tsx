import { View } from 'react-native';
import { useFileTransferStore } from '../file-transfer-store';
import { IncomingFilesCard } from './incoming-files-card';

/** Files sent to this phone, newest first, above the clips in the Inbox. */
export function IncomingFilesSection() {
	const incoming = useFileTransferStore((state) => state.incoming);
	const transfers = Object.values(incoming).sort(
		(a, b) => (b.receivedAt ?? b.sentAt) - (a.receivedAt ?? a.sentAt),
	);
	if (transfers.length === 0) return null;

	return (
		<View>
			{transfers.map((transfer) => (
				<IncomingFilesCard key={transfer.id} transfer={transfer} />
			))}
		</View>
	);
}
