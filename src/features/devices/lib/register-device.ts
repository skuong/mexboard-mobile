import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { apiFetch } from '@/lib/api-fetch';

type DeviceSettings = {
	pushToken: string | null;
	showClipInNotifications: boolean;
};

/** Registers this phone with the server, or updates its push token and settings. */
export async function registerDevice(
	sessionToken: string,
	deviceId: string,
	settings: DeviceSettings,
): Promise<void> {
	await apiFetch(`/api/devices/${encodeURIComponent(deviceId)}`, sessionToken, {
		method: 'PUT',
		body: JSON.stringify({
			name: Device.deviceName ?? Device.modelName ?? 'Phone',
			platform: Platform.OS === 'ios' ? 'ios' : 'android',
			...settings,
		}),
	});
}
