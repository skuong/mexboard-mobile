import { describe, expect, it } from 'vitest';
import { checkFilesToSend, describeFilesProblem } from '../lib/check-files-to-send';
import type { FileToSend } from '../lib/file-to-send';
import { MAX_SERVER_FILE_SIZE } from '../lib/file-transfer-limits';

function fileOf(name: string, size = 1000): FileToSend {
	return { uri: `file:///cache/${name}`, name, size, mimeType: 'video/mp4' };
}

function describeProblemWith(files: FileToSend[]): string | null {
	const problem = checkFilesToSend(files);
	return problem && describeFilesProblem(problem);
}

describe('checkFilesToSend', () => {
	it('accepts 20 files of up to 1 GB', () => {
		const files = Array.from({ length: 20 }, (_, index) =>
			fileOf(`${index}.mp4`, MAX_SERVER_FILE_SIZE),
		);
		expect(checkFilesToSend(files)).toBeNull();
	});

	it('names the file that is too large', () => {
		const files = [fileOf('Notes.pdf'), fileOf('Holiday.mp4', MAX_SERVER_FILE_SIZE + 1)];
		expect(describeProblemWith(files)).toBe('Holiday.mp4 is over the 1 GB limit.');
	});

	it('counts the files that are too large when there are several', () => {
		const files = [
			fileOf('a.mp4', MAX_SERVER_FILE_SIZE + 1),
			fileOf('b.mp4', MAX_SERVER_FILE_SIZE + 1),
		];
		expect(describeProblemWith(files)).toBe('2 files are over the 1 GB limit.');
	});

	it('says how many files to remove', () => {
		const files = Array.from({ length: 23 }, (_, index) => fileOf(`${index}.pdf`));
		expect(describeProblemWith(files)).toBe(
			'You can send up to 20 files at a time. Remove 3 to send the rest.',
		);
	});
});
