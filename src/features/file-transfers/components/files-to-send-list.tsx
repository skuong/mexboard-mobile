import { Text, View } from 'react-native';
import { useFilesToSendStore } from '../files-to-send-store';
import { formatFileSize } from '../lib/format-file-size';
import { FileToSendRow } from './file-to-send-row';
import { PickFilesButtons } from './pick-files-buttons';

/** The files about to be sent, with their total size; files can be added or removed until sending. */
export function FilesToSendList({ isLocked }: { isLocked: boolean }) {
	const files = useFilesToSendStore((state) => state.files);
	const { removeFiles } = useFilesToSendStore.getState();
	const totalBytes = files.reduce((total, file) => total + file.size, 0);

	return (
		<View>
			<View className="mx-0.5 mb-2.5 mt-5 flex-row justify-between">
				<Text className="text-xs font-semibold uppercase tracking-wider text-muted">Files</Text>
				{files.length > 0 && (
					<Text className="text-xs text-muted">{formatFileSize(totalBytes)}</Text>
				)}
			</View>
			{files.length > 0 && (
				<View className="overflow-hidden rounded-2xl border border-border bg-surface">
					{files.map((file, index) => (
						<FileToSendRow
							key={file.uri}
							file={file}
							isLast={index === files.length - 1}
							onRemove={isLocked ? undefined : () => removeFiles([file])}
						/>
					))}
				</View>
			)}
			{!isLocked && <PickFilesButtons />}
		</View>
	);
}
