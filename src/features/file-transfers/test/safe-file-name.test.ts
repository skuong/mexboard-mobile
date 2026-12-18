import { describe, expect, it } from 'vitest';
import { safeFileName, uniqueFileName } from '../lib/safe-file-name';

describe('safe file names', () => {
	it('keeps an ordinary name', () => {
		expect(safeFileName('Q4 report.pdf')).toBe('Q4 report.pdf');
	});

	it('never lets a name reach another folder', () => {
		expect(safeFileName('../../secrets.txt')).toBe('_.._secrets.txt');
		expect(safeFileName('a/b\\c.txt')).toBe('a_b_c.txt');
		expect(safeFileName('..')).toBe('file');
		expect(safeFileName('.hidden')).toBe('hidden');
		expect(safeFileName('')).toBe('file');
	});

	it('numbers a name that is taken, before the extension', () => {
		const taken = new Set(['photo.jpg', 'photo (2).jpg']);
		expect(uniqueFileName('photo.jpg', (name) => taken.has(name))).toBe('photo (3).jpg');
		expect(uniqueFileName('notes', (name) => name === 'notes')).toBe('notes (2)');
	});
});
