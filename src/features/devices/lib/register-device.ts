import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { apiFetch } from '@/lib/api-fetch';

/** How the server may notify this phone while the app is closed. */
type PushRegistration = {
	/** Null when notifications are off or not allowed. */
	pushToken: string | null;
	showClipInNotifications: boolean;
};

/**
 * The id of the sync key this phone holds (null for none), so other devices can
 * see whether it can read clips. Undefined until the key is loaded: the server
 * then keeps what it had.
 */
type ReportedSyncKeyId = string | null | undefined;

/** Registers this phone with the server, or updates its push token, settings and key. */
export async function registerDevice(
	sessionToken: string,
	deviceId: string,
	pushRegistration: PushRegistration,
	syncKeyId: ReportedSyncKeyId,
): Promise<void> {
	await apiFetch(`/api/devices/${encodeURIComponent(deviceId)}`, sessionToken, {
		method: 'PUT',
		body: JSON.stringify({
			name: Device.deviceName ?? Device.modelName ?? 'Phone',
			platform: Platform.OS === 'ios' ? 'ios' : 'android',
			...pushRegistration,
			syncKeyId,
		}),
	});
}
