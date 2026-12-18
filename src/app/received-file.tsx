import { router, useLocalSearchParams } from 'expo-router';
import { ExternalLink, FolderOpen, Image, Share2, Trash2 } from 'lucide-react-native';
import { Alert, Text, View } from 'react-native';
import { getCachedDeviceName } from '@/features/devices/lib/device-name';
import { FileKindIcon } from '@/features/file-transfers/components/file-kind-icon';
import { ReceivedFileActionRow } from '@/features/file-transfers/components/received-file-action-row';
import { useFileTransferStore } from '@/features/file-transfers/file-transfer-store';
import { formatFileSize } from '@/features/file-transfers/lib/format-file-size';
import {
	canSaveToPhotos,
	deleteReceivedFile,
	openFile,
	saveToFolder,
	saveToPhotos,
	shareFile,
} from '@/features/file-transfers/lib/received-file-actions';
import { useToastStore } from '@/features/toast/toast-store';

/** Runs a file action. With a title, a toast confirms it unless the user backed out (false). */
function runFileAction(action: Promise<unknown>, doneTitle?: string) {
	const { showToast } = useToastStore.getState();
	action
		.then((result) => {
			if (doneTitle && result !== false) showToast({ title: doneTitle });
		})
		.catch((error) => {
			console.warn('A file action failed', error);
			showToast({ title: "That didn't work", message: 'Try another way, or try again.' });
		});
}

export default function ReceivedFileScreen() {
	const params = useLocalSearchParams<{ transferId: string; fileIndex: string }>();
	const fileIndex = Number(params.fileIndex);
	const transfer = useFileTransferStore((state) => state.incoming[params.transferId]);
	const file = transfer?.files[fileIndex];
	const uri = transfer?.savedUris[fileIndex];

	if (!transfer || !file || !uri) {
		return (
			<View className="flex-1 items-center justify-center bg-surface">
				<Text className="text-muted">This file was deleted.</Text>
			</View>
		);
	}

	const confirmDelete = () =>
		Alert.alert('Delete this file?', 'It is removed from this phone only.', [
			{ text: 'Cancel', style: 'cancel' },
			{
				text: 'Delete',
				style: 'destructive',
				onPress: () => {
					router.back();
					deleteReceivedFile(transfer.id, fileIndex);
				},
			},
		]);

	return (
		<View className="flex-1 bg-surface px-5 pt-6">
			<View className="mb-4 flex-row items-center gap-3">
				<FileKindIcon mimeType={file.mimeType} />
				<View className="min-w-0 flex-1">
					<Text numberOfLines={2} className="text-[16px] font-semibold text-foreground">
						{file.name}
					</Text>
					<Text className="mt-0.5 text-[12.5px] text-muted">
						{formatFileSize(file.size)} · from {getCachedDeviceName(transfer.fromDeviceId)}
					</Text>
				</View>
			</View>
			<View className="overflow-hidden rounded-2xl border border-border bg-background">
				<ReceivedFileActionRow
					icon={FolderOpen}
					label="Save to a folder"
					onPress={() => runFileAction(saveToFolder(uri), 'Saved')}
				/>
				{canSaveToPhotos(file.mimeType) && (
					<ReceivedFileActionRow
						icon={Image}
						label="Save to Photos"
						onPress={() => runFileAction(saveToPhotos(uri), 'Saved to Photos')}
					/>
				)}
				<ReceivedFileActionRow
					icon={ExternalLink}
					label="Open"
					onPress={() => runFileAction(openFile(uri, file.mimeType))}
				/>
				<ReceivedFileActionRow
					icon={Share2}
					label="Share to another app"
					onPress={() => runFileAction(shareFile(uri, file.mimeType))}
				/>
				<ReceivedFileActionRow
					icon={Trash2}
					label="Delete from this phone"
					onPress={confirmDelete}
					isLast
				/>
			</View>
		</View>
	);
}
