import { Folder, Image } from 'lucide-react-native';
import { View } from 'react-native';
import { useToastStore } from '@/features/toast/toast-store';
import { useFilesToSendStore } from '../files-to-send-store';
import type { FileToSend } from '../lib/file-to-send';
import { MAX_FILES_PER_TRANSFER } from '../lib/file-transfer-limits';
import { pickDocuments } from '../lib/pick-documents';
import { pickPhotos } from '../lib/pick-photos';
import { PickFilesButton } from './pick-files-button';

async function addPickedFiles(pick: () => Promise<FileToSend[]>) {
	try {
		useFilesToSendStore.getState().addFiles(await pick());
	} catch (error) {
		console.warn('Picking files failed', error);
		useToastStore.getState().showToast({
			title: "Couldn't add the files",
			message: 'Check that this phone has free space, then pick them again.',
		});
	}
}

/** Adds photos and videos, or any other files, to what is about to be sent. */
export function PickFilesButtons() {
	const fileCount = useFilesToSendStore((state) => state.files.length);
	if (fileCount >= MAX_FILES_PER_TRANSFER) return null;

	return (
		<View className="mt-3 flex-row gap-2.5">
			<PickFilesButton
				label="Photos and videos"
				icon={Image}
				isLarge={fileCount === 0}
				onPress={() => addPickedFiles(() => pickPhotos(fileCount))}
			/>
			<PickFilesButton
				label="Files"
				icon={Folder}
				isLarge={fileCount === 0}
				onPress={() => addPickedFiles(pickDocuments)}
			/>
		</View>
	);
}
