import { describe, expect, it } from 'vitest';
import licenseNotices from '@/features/licenses/license-notices.json';
import packageJson from '../../../package.json' with { type: 'json' };
import { ANDROID_LIBRARIES } from '../android-libraries.ts';
import { createAndroidNotices } from '../create-android-notices.ts';
import { createPackageNotices } from '../create-package-notices.ts';
import { listDeclaredAndroidArtifacts } from '../list-declared-android-artifacts.ts';

const HOW_TO_UPDATE = 'Run "pnpm write-license-notices" and commit license-notices.json';

const DEPENDENCIES_THAT_STAY_OUT_OF_THE_APP = [
	'@polar-sh/sdk',
	'@tailwindcss/postcss',
	'lightningcss',
	'nativewind',
	'react-dom',
	'react-native-web',
	'tailwindcss',
];

const ARTIFACTS_THAT_ARE_NOT_OPEN_SOURCE = ['com.android.installreferrer:installreferrer'];

const listedPackages = licenseNotices.packages.flatMap(({ names }) => names);

describe('the notices shown in the app', () => {
	it('match the license files of the installed packages', () => {
		expect(createPackageNotices(listedPackages), HOW_TO_UPDATE).toEqual(licenseNotices.packages);
	});

	it('match the saved notices of the Android libraries', () => {
		expect(createAndroidNotices(), HOW_TO_UPDATE).toEqual(licenseNotices.androidLibraries);
	});

	it('cover every dependency that goes into the app', () => {
		const missing = Object.keys(packageJson.dependencies).filter(
			(name) =>
				!listedPackages.includes(name) && !DEPENDENCIES_THAT_STAY_OUT_OF_THE_APP.includes(name),
		);
		expect(missing, HOW_TO_UPDATE).toEqual([]);
	});

	it('cover every open source Android library that the packages and our modules use', () => {
		const coveredArtifacts = ANDROID_LIBRARIES.flatMap(({ artifacts }) => artifacts);
		const missing = listDeclaredAndroidArtifacts(listedPackages).filter(
			(artifact) =>
				!artifact.startsWith('com.facebook.react:') &&
				!artifact.startsWith('com.facebook.yoga:') &&
				!coveredArtifacts.some((covered) => artifact.startsWith(covered)) &&
				!ARTIFACTS_THAT_ARE_NOT_OPEN_SOURCE.includes(artifact),
		);
		expect(missing, 'Add the library to android-libraries.ts').toEqual([]);
	});
});
