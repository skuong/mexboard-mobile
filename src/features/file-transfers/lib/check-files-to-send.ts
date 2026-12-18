import type { FilesProblem, FileToSend } from './file-to-send';
import { MAX_FILE_SIZE, MAX_FILES_PER_TRANSFER } from './file-transfer-limits';

export function checkFilesToSend(files: FileToSend[]): FilesProblem {
	if (files.length > MAX_FILES_PER_TRANSFER) return 'too-many';
	if (files.some((file) => file.size > MAX_FILE_SIZE)) return 'too-large';
	return null;
}

export function describeFilesProblem(problem: FilesProblem): string | null {
	switch (problem) {
		case 'too-many':
			return `You can send up to ${MAX_FILES_PER_TRANSFER} files at a time.`;
		case 'too-large':
			return 'Files can be up to 250 MB each.';
		default:
			return null;
	}
}
