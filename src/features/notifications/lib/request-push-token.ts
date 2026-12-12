import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';

export type PushTokenResult =
	| { status: 'granted'; pushToken: string }
	| { status: 'denied' }
	| { status: 'unavailable'; reason: string };

/** Asks for notification permission if needed and returns this device's Expo push token. */
export async function requestPushToken(): Promise<PushTokenResult> {
	if (!Device.isDevice) {
		return { status: 'unavailable', reason: 'Push notifications need a real device.' };
	}

	const { granted } = await Notifications.requestPermissionsAsync();
	if (!granted) return { status: 'denied' };

	const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
	if (!projectId) {
		return { status: 'unavailable', reason: 'The app has no EAS project id (run `eas init`).' };
	}

	const { data: pushToken } = await Notifications.getExpoPushTokenAsync({ projectId });
	return { status: 'granted', pushToken };
}
