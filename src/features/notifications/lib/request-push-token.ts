import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';

export type PushTokenResult =
	| { status: 'granted'; pushToken: string }
	| { status: 'denied' }
	| { status: 'unavailable'; reason: string };

function describeTokenError(error: unknown): string {
	const errorMessage = error instanceof Error ? error.message : String(error);
	return `This phone couldn't get a push token: ${errorMessage}`;
}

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

	try {
		const { data: pushToken } = await Notifications.getExpoPushTokenAsync({ projectId });
		return { status: 'granted', pushToken };
	} catch (error) {
		return { status: 'unavailable', reason: describeTokenError(error) };
	}
}
