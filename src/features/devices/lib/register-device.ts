import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { canUseCompression } from '@/features/file-transfers/lib/chunk-compression';
import { apiFetch } from '@/lib/api-fetch';

/** What this phone tells the server about itself, beyond its name and platform. */
type PhoneRegistration = {
	/** For notifications while the app is closed. Null when they are off or not allowed. */
	pushToken: string | null;
	showClipInNotifications: boolean;
	/**
	 * The id of the sync key this phone holds (null for none), so other devices
	 * can see whether it can read clips. Undefined until the key is loaded: the
	 * server then keeps what it had.
	 */
	syncKeyId: string | null | undefined;
};

/** Registers this phone with the server, or updates its push token, settings and key. */
export async function registerDevice(
	sessionToken: string,
	deviceId: string,
	registration: PhoneRegistration,
): Promise<void> {
	await apiFetch(`/api/devices/${encodeURIComponent(deviceId)}`, sessionToken, {
		method: 'PUT',
		body: JSON.stringify({
			name: Device.deviceName ?? Device.modelName ?? 'Phone',
			platform: Platform.OS === 'ios' ? 'ios' : 'android',
			...registration,
			canReceiveFiles: true,
			canReceiveCompressedFiles: canUseCompression(),
		}),
	});
}
