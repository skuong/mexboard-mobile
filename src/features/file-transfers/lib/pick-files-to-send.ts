import { getDocumentAsync } from 'expo-document-picker';
import { File } from 'expo-file-system';
import type { FileToSend } from './file-to-send';

/** Opens the system file picker. Returns the chosen files, copied to the cache, or none. */
export async function pickFilesToSend(): Promise<FileToSend[]> {
	const result = await getDocumentAsync({ multiple: true, copyToCacheDirectory: true });
	if (result.canceled) return [];
	return result.assets.map((asset) => ({
		uri: asset.uri,
		name: asset.name,
		size: asset.size ?? new File(asset.uri).size,
		mimeType: asset.mimeType ?? 'application/octet-stream',
	}));
}
