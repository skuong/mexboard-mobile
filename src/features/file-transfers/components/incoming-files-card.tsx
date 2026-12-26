import { Download } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { Button } from '@/components/button';
import { formatRelativeTime } from '@/features/clipboard/lib/format-relative-time';
import { getCachedDeviceName } from '@/features/devices/lib/device-name';
import { type IncomingTransfer, useFileTransferStore } from '../file-transfer-store';
import type { FileTransferClient } from '../lib/file-transfer-api';
import { formatFileSize } from '../lib/format-file-size';
import { declineFiles, receiveFiles } from '../lib/receive-files';
import { stopRunningTransfer } from '../lib/running-transfers';
import { ProgressBar } from './progress-bar';
import { ReceivedFileRow } from './received-file-row';

function runWithClient(action: (client: FileTransferClient) => Promise<unknown>) {
	const client = useFileTransferStore.getState().client;
	if (client) action(client).catch((error) => console.warn('A file action failed', error));
}

function IncomingFilesActions({ transfer }: { transfer: IncomingTransfer }) {
	if (transfer.status === 'downloading') {
		const fraction = transfer.totalBytes === 0 ? 1 : transfer.receivedBytes / transfer.totalBytes;
		return (
			<View className="mt-3 gap-2.5">
				{transfer.isDirect && (
					<Text className="text-[13px] text-muted">Receiving on your network</Text>
				)}
				<ProgressBar fraction={fraction} />
				<Button
					label="Stop"
					size="sm"
					variant="secondary"
					onPress={() => stopRunningTransfer(transfer.id)}
				/>
			</View>
		);
	}
	if (transfer.status === 'received') return null;
	return (
		<View className="mt-3 flex-row gap-2">
			<Button
				label={`${transfer.status === 'failed' ? 'Try again' : 'Download'} ${formatFileSize(transfer.totalBytes)}`}
				icon={Download}
				size="sm"
				className="flex-1"
				onPress={() => runWithClient((client) => receiveFiles(client, transfer.id))}
			/>
			<Button
				label="Not now"
				size="sm"
				variant="secondary"
				onPress={() => runWithClient((client) => declineFiles(client, transfer.id))}
			/>
		</View>
	);
}

/** Files sent to this phone: download or turn down, then tap a file to save, open or share it. */
export function IncomingFilesCard({ transfer }: { transfer: IncomingTransfer }) {
	const count = transfer.files.length;
	return (
		<View className="mb-3 rounded-2xl border border-border bg-surface p-3.5">
			<View className="mb-2 flex-row justify-between">
				<Text className="text-[12.5px] text-muted">
					From{' '}
					<Text className="font-semibold text-foreground">
						{getCachedDeviceName(transfer.fromDeviceId)}
					</Text>
					{count > 1 ? ` · ${count} files` : ''}
				</Text>
				<Text className="text-[12.5px] text-muted">
					{formatRelativeTime(transfer.receivedAt ?? transfer.sentAt)}
				</Text>
			</View>
			{transfer.files.map((file, index) => (
				<ReceivedFileRow
					// A transfer's files never change order: the index is the file's place in it.
					// biome-ignore lint/suspicious/noArrayIndexKey: the index identifies the file
					key={index}
					transferId={transfer.id}
					fileIndex={index}
					file={file}
					isOnPhone={transfer.status === 'received' && transfer.savedUris[index] !== ''}
				/>
			))}
			{transfer.status === 'failed' && (
				<Text className="mt-2 text-[13px] text-muted">The download didn't finish.</Text>
			)}
			<IncomingFilesActions transfer={transfer} />
		</View>
	);
}
