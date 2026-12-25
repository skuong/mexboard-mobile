import { apiFetch } from '@/lib/api-fetch';

/**
 * Takes this phone off the account's devices. Its notifications stop, and the server lets
 * someone else register the phone, which it refuses while the phone belongs to an account.
 */
export async function unregisterDevice(sessionToken: string, deviceId: string): Promise<void> {
	await apiFetch(`/api/devices/${encodeURIComponent(deviceId)}`, sessionToken, {
		method: 'DELETE',
	});
}
