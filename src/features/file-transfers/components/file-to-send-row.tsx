import clsx from 'clsx';
import { X } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { IconButton } from '@/components/icon-button';
import { isTooLargeToSend } from '../lib/check-files-to-send';
import type { FileToSend } from '../lib/file-to-send';
import { formatFileSize } from '../lib/format-file-size';
import { FileKindIcon } from './file-kind-icon';

type FileToSendRowProps = {
	file: FileToSend;
	/** Left out while the files are being sent. */
	onRemove?: () => void;
	isLast: boolean;
};

export function FileToSendRow({ file, onRemove, isLast }: FileToSendRowProps) {
	const isTooLarge = isTooLargeToSend(file);

	return (
		<View
			className={clsx(
				'flex-row items-center gap-3 px-3.5 py-3',
				!isLast && 'border-b border-border',
			)}
		>
			<FileKindIcon mimeType={file.mimeType} />
			<View className="min-w-0 flex-1">
				<Text numberOfLines={1} className="text-[15px] text-foreground">
					{file.name}
				</Text>
				<Text className={clsx('mt-0.5 text-[12.5px]', isTooLarge ? 'text-danger' : 'text-muted')}>
					{formatFileSize(file.size)}
					{isTooLarge && ', over the 250 MB limit'}
				</Text>
			</View>
			{onRemove && (
				<IconButton
					icon={X}
					shape="circle"
					accessibilityLabel={`Remove ${file.name}`}
					onPress={onRemove}
				/>
			)}
		</View>
	);
}
