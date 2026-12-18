import { existsSync } from 'node:fs';
import type { ConfigContext, ExpoConfig } from 'expo/config';

/**
 * Firebase's config for the Android app. Android needs it to get a push token.
 * It isn't committed: the APK workflow writes it from the GOOGLE_SERVICES_JSON secret,
 * and locally you can download it from the Firebase console.
 */
const GOOGLE_SERVICES_FILE = './google-services.json';

/** Adds the Firebase config to app.json's settings when the file is there. */
export default ({ config }: ConfigContext): ExpoConfig => {
	const appConfig = config as ExpoConfig;
	if (!existsSync(GOOGLE_SERVICES_FILE)) {
		console.warn(`No ${GOOGLE_SERVICES_FILE}: this Android build can't get push notifications.`);
		return appConfig;
	}

	return {
		...appConfig,
		android: { ...appConfig.android, googleServicesFile: GOOGLE_SERVICES_FILE },
	};
};
