import type { LicenseNotice } from '@/features/licenses/license-notice';
import licenseNotices from '@/features/licenses/license-notices.json';

export const packageNotices: LicenseNotice[] = licenseNotices.packages;
export const androidLibraryNotices: LicenseNotice[] = licenseNotices.androidLibraries;

export const titleOf = (notice: LicenseNotice) => notice.names[0];

export const findLicenseNotice = (title: string) =>
	[...packageNotices, ...androidLibraryNotices].find((notice) => titleOf(notice) === title);

export function describeOtherNames({ names: [, ...otherNames] }: LicenseNotice) {
	if (otherNames.length === 0) return null;
	return otherNames.length === 1 ? `and ${otherNames[0]}` : `and ${otherNames.length} more`;
}
