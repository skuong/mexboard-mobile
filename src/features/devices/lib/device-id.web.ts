import { createRandomId } from '@/lib/create-random-id';

const DEVICE_ID_KEY = 'mexboard-device-id';

/** Web preview version of device-id.ts: expo-sqlite's key-value store stalls in browsers. */
export async function getDeviceId(): Promise<string> {
	const savedDeviceId = localStorage.getItem(DEVICE_ID_KEY);
	if (savedDeviceId) return savedDeviceId;

	const deviceId = `browser-${createRandomId()}`;
	localStorage.setItem(DEVICE_ID_KEY, deviceId);
	return deviceId;
}
