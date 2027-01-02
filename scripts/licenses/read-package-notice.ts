import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { joinWrappedLines } from './join-wrapped-lines.ts';
import type { LicensedSoftware } from './licensed-software.ts';

const LICENSE_FILE = /^licen[sc]e(\.\w+)?$/i;

const LICENSE_FILES_OF_PACKAGES_WITHOUT_ONE: Record<string, string> = {
	'@better-auth/utils': 'node_modules/better-auth/LICENSE.md',
	'@polar-sh/checkout': 'node_modules/@polar-sh/better-auth/LICENSE',
	'@radix-ui/react-compose-refs': 'node_modules/@radix-ui/react-slot/LICENSE',
	'@react-native/asset-utils': 'node_modules/react-native/LICENSE',
	'@react-native/js-polyfills': 'node_modules/react-native/LICENSE',
	'@react-native/normalize-colors': 'node_modules/react-native/LICENSE',
	'@react-native/virtualized-lists': 'node_modules/react-native/LICENSE',
	'expo-router': 'node_modules/expo/LICENSE',
	'standard-navigation': 'scripts/licenses/package-notice-files/standard-navigation.txt',
};

const packageFolder = (packageName: string) => join('node_modules', packageName);

function findLicenseFile(packageName: string) {
	const folder = packageFolder(packageName);
	const ownFile = readdirSync(folder).find((file) => LICENSE_FILE.test(file));
	if (ownFile) return join(folder, ownFile);

	const fileElsewhere = LICENSE_FILES_OF_PACKAGES_WITHOUT_ONE[packageName];
	if (!fileElsewhere) throw new Error(`${packageName} has no license file`);
	return fileElsewhere;
}

function licenseNameFrom(text: string) {
	if (text.includes('Apache License')) return 'Apache-2.0';
	if (text.includes('Permission is hereby granted, free of charge')) return 'MIT';
	throw new Error(`Unknown license: ${text.slice(0, 80)}`);
}

export function readPackageNotice(packageName: string): LicensedSoftware {
	const manifest = JSON.parse(
		readFileSync(join(packageFolder(packageName), 'package.json'), 'utf-8'),
	) as { license?: string };
	const text = readFileSync(findLicenseFile(packageName), 'utf-8');
	return {
		name: packageName,
		license: manifest.license ?? licenseNameFrom(text),
		text: joinWrappedLines(text),
	};
}
