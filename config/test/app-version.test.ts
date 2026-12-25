import { describe, expect, it } from 'vitest';
import { getAndroidVersionCode, getVersionName } from '../app-version.ts';
import type { HeadCommit } from '../head-commit.ts';

/** The highest version code Google Play accepts. */
const MAX_VERSION_CODE = 2_100_000_000;

const commit: HeadCommit = {
	shortHash: 'f30746a',
	committedAt: new Date('2026-12-24T15:35:27Z'),
};

describe('the version name', () => {
	it("is package.json's version in a release", () => {
		const versionName = getVersionName({ packageVersion: '1.1.0', commit, isReleaseBuild: true });
		expect(versionName).toBe('1.1.0');
	});

	it('names the commit in a build between releases', () => {
		const versionName = getVersionName({ packageVersion: '1.1.0', commit, isReleaseBuild: false });
		expect(versionName).toBe('1.1.0+f30746a');
	});
});

describe('the Android version code', () => {
	it('is higher for a later commit', () => {
		const laterCommit = { ...commit, committedAt: new Date('2026-12-24T15:36:27Z') };
		expect(getAndroidVersionCode(laterCommit)).toBeGreaterThan(getAndroidVersionCode(commit));
	});

	it('updates the first APKs, which all had version code 1', () => {
		expect(getAndroidVersionCode(commit)).toBeGreaterThan(1);
	});

	it('is a whole number that Google Play accepts for decades', () => {
		const distantCommit = { ...commit, committedAt: new Date('2100-01-01T00:00:00Z') };
		expect(Number.isInteger(getAndroidVersionCode(commit))).toBe(true);
		expect(getAndroidVersionCode(distantCommit)).toBeLessThan(MAX_VERSION_CODE);
	});
});
