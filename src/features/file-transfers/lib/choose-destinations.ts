import { File } from 'expo-file-system';
import type { IncomingTransfer } from '../file-transfer-store';
import { transferFolder } from './received-files-folder';
import { safeFileName, uniqueFileName } from './safe-file-name';

/** Where to save each file of a transfer, in the order of its files. */
export function chooseDestinations({ id, files }: IncomingTransfer): File[] {
	const folder = transferFolder(id);
	const takenNames = new Set<string>();
	return files.map((file) => {
		const name = uniqueFileName(safeFileName(file.name), (candidate) => takenNames.has(candidate));
		takenNames.add(name);
		return new File(folder, name);
	});
}
