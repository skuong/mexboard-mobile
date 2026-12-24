import { randomUUID } from 'expo-crypto';
import { Directory, File, Paths } from 'expo-file-system';
import type { FileToSend } from './file-to-send';
import { safeFileName } from './safe-file-name';

function outgoingFolder(): Directory {
	return new Directory(Paths.cache, 'outgoing-files');
}

/**
 * Copies a shared file into the app's cache, so it can be read in chunks
 * however the sharing app handed it over (a file path or a content uri).
 * The size is read once the copy has finished, since the sealed sizes the
 * server is told come from it.
 */
export async function copyToSendCache(source: {
	uri: string;
	name: string;
	mimeType: string;
}): Promise<FileToSend> {
	const folder = new Directory(outgoingFolder(), randomUUID());
	folder.create({ intermediates: true });
	const copy = new File(folder, safeFileName(source.name));
	await new File(source.uri).copy(copy);
	return { uri: copy.uri, name: source.name, size: copy.size, mimeType: source.mimeType };
}

/**
 * Removes the cache copies of these files, once they are sent or the Send
 * sheet closes without sending them. Picked files outside the cache stay.
 */
export function removeSendCopies(files: FileToSend[]) {
	const cacheUri = outgoingFolder().uri;
	for (const file of files) {
		if (!file.uri.startsWith(cacheUri)) continue;
		const copyFolder = new File(file.uri).parentDirectory;
		if (copyFolder.exists) copyFolder.delete();
	}
}
