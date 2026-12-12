import Storage from 'expo-sqlite/kv-store';
import { createRandomId } from '@/lib/create-random-id';

const DEVICE_ID_KEY = 'mexboard-device-id';

/**
 * A random id for this install, created on first use and kept forever.
 * The server uses it to tell this phone apart from the user's other devices.
 */
export async function getDeviceId(): Promise<string> {
	const savedDeviceId = await Storage.getItemAsync(DEVICE_ID_KEY);
	if (savedDeviceId) return savedDeviceId;

	const deviceId = `phone-${createRandomId()}`;
	await Storage.setItemAsync(DEVICE_ID_KEY, deviceId);
	return deviceId;
}
