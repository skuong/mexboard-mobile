import { apiFetch } from '@/lib/api-fetch';
import { getDeviceId } from './device-id';

/**
 * Takes a device off the account. The server signs it out, closes its connection and stops
 * sending it anything. This phone stays signed in, even when the device is this phone.
 */
export async function removeUserDevice(sessionToken: string, deviceId: string): Promise<void> {
	await apiFetch(`/api/devices/${encodeURIComponent(deviceId)}`, sessionToken, {
		method: 'DELETE',
		headers: { 'X-Mexboard-Device-Id': await getDeviceId() },
	});
}
