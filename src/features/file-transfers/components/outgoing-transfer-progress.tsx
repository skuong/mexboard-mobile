import { CircleCheck, WifiOff } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { useThemeColors } from '@/theme/use-theme-colors';
import { useFileTransferStore } from '../file-transfer-store';
import { describeOutgoingTransfer } from '../lib/describe-outgoing-transfer';
import { fileUploadModule } from '../lib/file-upload-module';
import { formatFileSize } from '../lib/format-file-size';
import { listServerRouteReasons } from '../lib/list-server-route-reasons';
import { ProgressBar } from './progress-bar';
import { ServerRouteNote } from './server-route-note';

export function OutgoingTransferProgress({ transferId }: { transferId: string }) {
	const colors = useThemeColors();
	const transfer = useFileTransferStore((state) => state.outgoing[transferId]);
	if (!transfer) return null;

	const fraction = transfer.totalBytes === 0 ? 1 : transfer.sentBytes / transfer.totalBytes;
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
					{describeOutgoingTransfer(transfer, !!fileUploadModule)}
				</Text>
			</View>
			{listServerRouteReasons(transfer).map(({ computerId, problem }) => (
				<ServerRouteNote
					key={computerId}
					computerId={computerId}
					problem={problem}
					isSent={isDone}
				/>
			))}
		</View>
	);
}
