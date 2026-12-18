import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import type { ManifestFile } from '../lib/file-transfer-protocol';
import { formatFileSize } from '../lib/format-file-size';
import { FileKindIcon } from './file-kind-icon';

type ReceivedFileRowProps = {
	transferId: string;
	fileIndex: number;
	file: ManifestFile;
	/** False until the file is downloaded, and after it is deleted from this phone. */
	isOnPhone: boolean;
};

/** One file of a card in the Inbox. Once downloaded, a tap shows what can be done with it. */
export function ReceivedFileRow({ transferId, fileIndex, file, isOnPhone }: ReceivedFileRowProps) {
	return (
		<Pressable
			disabled={!isOnPhone}
			onPress={() => router.push({ pathname: '/received-file', params: { transferId, fileIndex } })}
			accessibilityRole={isOnPhone ? 'button' : undefined}
			accessibilityHint={isOnPhone ? 'Shows ways to save, open or share the file.' : undefined}
			className="flex-row items-center gap-3 py-1.5 active:opacity-70"
		>
			<FileKindIcon mimeType={file.mimeType} />
			<View className="min-w-0 flex-1">
				<Text numberOfLines={1} className="text-[14.5px] text-foreground">
					{file.name}
				</Text>
				<Text className="mt-0.5 text-[12.5px] text-muted">{formatFileSize(file.size)}</Text>
			</View>
		</Pressable>
	);
}
