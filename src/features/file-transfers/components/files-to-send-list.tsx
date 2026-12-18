import { Plus } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { Button } from '@/components/button';
import { useFilesToSendStore } from '../files-to-send-store';
import { checkFilesToSend, describeFilesProblem } from '../lib/check-files-to-send';
import { formatFileSize } from '../lib/format-file-size';
import { pickFilesToSend } from '../lib/pick-files-to-send';
import { FileToSendRow } from './file-to-send-row';

/** The files about to be sent, with their total size; files can be added or removed until sending. */
export function FilesToSendList({ isLocked }: { isLocked: boolean }) {
	const files = useFilesToSendStore((state) => state.files);
	const { addFiles, removeFile } = useFilesToSendStore.getState();
	const totalBytes = files.reduce((total, file) => total + file.size, 0);
	const problem = describeFilesProblem(checkFilesToSend(files));

	const onAddFiles = async () => {
		try {
			addFiles(await pickFilesToSend());
		} catch (error) {
			console.warn('Picking files failed', error);
		}
	};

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
							onRemove={isLocked ? undefined : () => removeFile(file.uri)}
						/>
					))}
				</View>
			)}
			{!isLocked && (
				<Button
					label="Add files"
					icon={Plus}
					variant="secondary"
					onPress={onAddFiles}
					className="mt-3"
				/>
			)}
			{problem && <Text className="mt-3 text-[13px] leading-5 text-muted">{problem}</Text>}
		</View>
	);
}
