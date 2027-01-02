import packageJson from '../../package.json' with { type: 'json' };
import { groupByNotice } from './group-by-notice.ts';
import { readPackageNotice } from './read-package-notice.ts';

const isInstalledDirectly = (packageName: string) => packageName in packageJson.dependencies;

function byImportance(left: string, right: string) {
	return (
		Number(isInstalledDirectly(right)) - Number(isInstalledDirectly(left)) ||
		left.length - right.length ||
		left.localeCompare(right, 'en')
	);
}

export const createPackageNotices = (packageNames: string[]) =>
	groupByNotice(packageNames.toSorted(byImportance).map(readPackageNotice));
