import { existsSync } from 'node:fs';
import type { ConfigContext, ExpoConfig } from 'expo/config';
import { getAndroidVersionCode, getVersionName } from './config/app-version.ts';
import { readHeadCommit } from './config/head-commit.ts';
import packageJson from './package.json';

/**
 * Firebase's config for the Android app. Android needs it to get a push token.
 * It isn't committed: the APK workflow writes it from the GOOGLE_SERVICES_JSON secret,
 * and locally you can download it from the Firebase console.
 */
const GOOGLE_SERVICES_FILE = './google-services.json';

function findGoogleServicesFile(): string | undefined {
	if (existsSync(GOOGLE_SERVICES_FILE)) return GOOGLE_SERVICES_FILE;
	console.warn(`No ${GOOGLE_SERVICES_FILE}: this Android build can't get push notifications.`);
}

/** Adds what differs between builds to app.json's settings: the version and the Firebase config. */
export default ({ config }: ConfigContext): ExpoConfig => {
	const appConfig = config as ExpoConfig;
	const commit = readHeadCommit();

	return {
		...appConfig,
		version: getVersionName({
			packageVersion: packageJson.version,
			commit,
			isReleaseBuild: process.env.IS_RELEASE_BUILD === 'true',
		}),
		android: {
			...appConfig.android,
			versionCode: getAndroidVersionCode(commit),
			googleServicesFile: findGoogleServicesFile(),
		},
	};
};
