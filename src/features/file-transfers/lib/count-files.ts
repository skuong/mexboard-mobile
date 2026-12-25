/** "1 file" or "3 files". */
export function countFiles(count: number): string {
	return count === 1 ? '1 file' : `${count} files`;
}
