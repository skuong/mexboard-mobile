import { X } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { Button } from '@/components/button';
import { useFilesToSendStore } from '../files-to-send-store';
import { describeFilesProblem, type FilesProblem } from '../lib/check-files-to-send';

function describeRemoval(tooLargeCount: number, fileCount: number): string {
	const label = tooLargeCount === 1 ? 'Remove it' : 'Remove them';
	return tooLargeCount < fileCount ? `${label} to send the rest` : label;
}

/** Why the files can't be sent as they are, with a button that removes the ones that are too large. */
export function FilesProblemFooter({ problem }: { problem: FilesProblem }) {
	const fileCount = useFilesToSendStore((state) => state.files.length);
	const { removeFiles } = useFilesToSendStore.getState();

	return (
		<View className="gap-2.5 pt-3">
			<Text className="text-center text-[13px] leading-5 text-muted">
				{describeFilesProblem(problem)}
			</Text>
			{problem.kind === 'too-large' && (
				<Button
					label={describeRemoval(problem.tooLargeFiles.length, fileCount)}
					icon={X}
					onPress={() => removeFiles(problem.tooLargeFiles)}
				/>
			)}
		</View>
	);
}
