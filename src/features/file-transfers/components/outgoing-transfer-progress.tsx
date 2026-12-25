import { CircleCheck, WifiOff } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { useThemeColors } from '@/theme/use-theme-colors';
import { type OutgoingTransfer, useFileTransferStore } from '../file-transfer-store';
import { fileUploadModule } from '../lib/file-upload-module';
import { formatFileSize } from '../lib/format-file-size';
import { ProgressBar } from './progress-bar';

function describeStatus(transfer: OutgoingTransfer, deliveredCount: number): string {
	const deviceCount = transfer.toDeviceIds.length;
	switch (transfer.status) {
		case 'uploading':
			return fileUploadModule
				? 'You can leave Mexboard now. Sending carries on.'
				: 'Keep Mexboard open until it finishes.';
		case 'waiting':
			return 'Waiting for a connection. It carries on by itself.';
		case 'sent':
			return deliveredCount === deviceCount
				? 'Every device has the files.'
				: `Sent. ${deliveredCount} of ${deviceCount} devices have downloaded them.`;
		case 'cancelled':
			return 'Cancelled. Devices that already downloaded the files keep them.';
		case 'failed':
			return transfer.failureMessage ?? "The files weren't sent. Try again.";
	}
}

/** Total progress of an upload, then how many devices have downloaded the files. */
export function OutgoingTransferProgress({ transferId }: { transferId: string }) {
	const colors = useThemeColors();
	const transfer = useFileTransferStore((state) => state.outgoing[transferId]);
	if (!transfer) return null;

	const fraction = transfer.totalBytes === 0 ? 1 : transfer.sentBytes / transfer.totalBytes;
	const deliveredCount = Object.values(transfer.deliveries).filter((o) => o === 'received').length;
	const isDone = transfer.status === 'sent';

	return (
		<View className="mt-4 rounded-2xl border border-border bg-surface p-4">
			<View className="mb-3 flex-row items-baseline justify-between">
				<Text className="text-[28px] font-semibold text-foreground">
					{isDone ? 'Sent' : `${Math.round(fraction * 100)}%`}
				</Text>
				<Text className="text-[13px] text-muted">
					{formatFileSize(transfer.sentBytes)} of {formatFileSize(transfer.totalBytes)}
				</Text>
			</View>
			<ProgressBar fraction={fraction} />
			<View className="mt-3 flex-row items-center gap-1.5">
				{isDone && <CircleCheck size={15} strokeWidth={2} color={colors.muted} />}
				{transfer.status === 'waiting' && (
					<WifiOff size={15} strokeWidth={2} color={colors.muted} />
				)}
				<Text className="flex-1 text-[13px] leading-5 text-muted">
					{describeStatus(transfer, deliveredCount)}
				</Text>
			</View>
		</View>
	);
}
