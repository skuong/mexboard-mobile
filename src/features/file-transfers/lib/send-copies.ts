import { randomUUID } from 'expo-crypto';
import { Directory, File, Paths } from 'expo-file-system';
import type { FileToSend } from './file-to-send';
import { safeFileName } from './safe-file-name';

function outgoingFolder(): Directory {
	return new Directory(Paths.cache, 'outgoing-files');
}

/** Where expo-document-picker and expo-image-picker copy what is picked. */
function pickerFolders(): Directory[] {
	return ['DocumentPicker', 'ImagePicker'].map((name) => new Directory(Paths.cache, name));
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
 * sheet closes without sending them. Files outside those folders stay.
 */
export function removeSendCopies(files: FileToSend[]) {
	for (const { uri } of files) {
		const copy = new File(uri);
		if (uri.startsWith(outgoingFolder().uri)) {
			if (copy.parentDirectory.exists) copy.parentDirectory.delete();
		} else if (pickerFolders().some((folder) => uri.startsWith(folder.uri)) && copy.exists) {
			copy.delete();
		}
	}
}

/**
 * Removes the copies left behind when the app was closed before it could tidy up, except those of
 * the files that are still to be sent.
 */
export function removeLeftoverSendCopies(filesToKeep: FileToSend[]) {
	for (const folder of [outgoingFolder(), ...pickerFolders()]) {
		for (const leftover of folder.exists ? folder.list() : []) {
			if (!filesToKeep.some(({ uri }) => uri.startsWith(leftover.uri))) leftover.delete();
		}
	}
}
