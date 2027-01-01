import type { FileToSend } from './file-to-send';
import { MAX_FILES_PER_TRANSFER, MAX_SERVER_FILE_SIZE } from './file-transfer-limits';

export type FilesProblem =
	| { kind: 'too-large'; tooLargeFiles: FileToSend[] }
	| { kind: 'too-many'; excessCount: number };

export function isTooLargeToSend(file: FileToSend): boolean {
	return file.size > MAX_SERVER_FILE_SIZE;
}

export function checkFilesToSend(files: FileToSend[]): FilesProblem | null {
	const tooLargeFiles = files.filter(isTooLargeToSend);
	if (tooLargeFiles.length > 0) return { kind: 'too-large', tooLargeFiles };
	const excessCount = files.length - MAX_FILES_PER_TRANSFER;
	return excessCount > 0 ? { kind: 'too-many', excessCount } : null;
}

export function describeFilesProblem(problem: FilesProblem): string {
	if (problem.kind === 'too-many') {
		return `You can send up to ${MAX_FILES_PER_TRANSFER} files at a time. Remove ${problem.excessCount} to send the rest.`;
	}
	const [firstFile, ...otherFiles] = problem.tooLargeFiles;
	return otherFiles.length === 0
		? `${firstFile.name} is over the 1 GB limit.`
		: `${problem.tooLargeFiles.length} files are over the 1 GB limit.`;
}
