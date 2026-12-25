import { File } from 'expo-file-system';
import { launchImageLibraryAsync } from 'expo-image-picker';
import type { FileToSend } from './file-to-send';
import { MAX_FILES_PER_TRANSFER } from './file-transfer-limits';
import { namePickedPhoto } from './name-picked-photo';

/**
 * Opens the system photo picker, which needs no permission and shows the app
 * only what is chosen. Returns the photos and videos, copied to the cache as
 * they are. The size is the copy's, since the photo library's can differ.
 */
export async function pickPhotos(alreadyPickedCount: number): Promise<FileToSend[]> {
	const result = await launchImageLibraryAsync({
		mediaTypes: ['images', 'videos'],
		allowsMultipleSelection: true,
		selectionLimit: MAX_FILES_PER_TRANSFER - alreadyPickedCount,
		quality: 1,
	});
	if (result.canceled) return [];
	const pickedOn = new Date();
	return result.assets.map((asset, index) => ({
		uri: asset.uri,
		name: namePickedPhoto(asset, alreadyPickedCount + index + 1, pickedOn),
		size: new File(asset.uri).size,
		mimeType: asset.mimeType ?? (asset.type === 'video' ? 'video/mp4' : 'image/jpeg'),
	}));
}
