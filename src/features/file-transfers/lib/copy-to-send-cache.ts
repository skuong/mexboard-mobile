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
 */
export function copyToSendCache(source: {
	uri: string;
	name: string;
	mimeType: string;
}): FileToSend {
	const folder = new Directory(outgoingFolder(), randomUUID());
	folder.create({ intermediates: true });
	const copy = new File(folder, safeFileName(source.name));
	new File(source.uri).copy(copy);
	return { uri: copy.uri, name: source.name, size: copy.size, mimeType: source.mimeType };
}

/** Removes the copies once they are sent or the screen is closed. */
export function clearSendCache() {
	const folder = outgoingFolder();
	if (folder.exists) folder.delete();
}
