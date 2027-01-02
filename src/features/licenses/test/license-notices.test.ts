import { describe, expect, it } from 'vitest';
import {
	androidLibraryNotices,
	describeOtherNames,
	findLicenseNotice,
	packageNotices,
	titleOf,
} from '../lib/license-notices';

describe('license notices', () => {
	it('give every row a title of its own, so that a tap opens the right notice', () => {
		const titles = [...packageNotices, ...androidLibraryNotices].map(titleOf);
		expect(new Set(titles).size).toBe(titles.length);
	});

	it("include Lucide's notice", () => {
		expect(findLicenseNotice('lucide-react-native')?.text).toContain(
			'Lucide Icons and Contributors',
		);
	});

	it('say what else a shared notice covers', () => {
		const noticeFor = (...names: string[]) => ({ names, license: 'MIT', text: '' });
		expect(describeOtherNames(noticeFor('jose'))).toBeNull();
		expect(describeOtherNames(noticeFor('react', 'scheduler'))).toBe('and scheduler');
		expect(describeOtherNames(noticeFor('expo', 'expo-font', 'expo-crypto'))).toBe('and 2 more');
	});
});
