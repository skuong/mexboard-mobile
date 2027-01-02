import * as Notifications from 'expo-notifications';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { requestPushToken } from '../lib/request-push-token';

vi.mock('expo-device', () => ({ isDevice: true }));
vi.mock('expo-constants', () => ({
	default: { expoConfig: { extra: { eas: { projectId: 'project-1' } } } },
}));
vi.mock('expo-notifications', () => ({
	requestPermissionsAsync: vi.fn(),
	getExpoPushTokenAsync: vi.fn(),
}));

const requestPermissions = vi.mocked(Notifications.requestPermissionsAsync);
const getExpoPushToken = vi.mocked(Notifications.getExpoPushTokenAsync);

describe('requestPushToken', () => {
	beforeEach(() => {
		requestPermissions.mockResolvedValue({ granted: true } as never);
	});

	it('returns the Expo push token once notifications are allowed', async () => {
		getExpoPushToken.mockResolvedValue({ data: 'ExponentPushToken[abc]', type: 'expo' });

		expect(await requestPushToken()).toEqual({
			status: 'granted',
			pushToken: 'ExponentPushToken[abc]',
		});
		expect(getExpoPushToken).toHaveBeenCalledWith({ projectId: 'project-1' });
	});

	it('reports a failed token request with its reason instead of throwing', async () => {
		getExpoPushToken.mockRejectedValue(new Error('Default FirebaseApp is not initialized'));

		expect(await requestPushToken()).toEqual({
			status: 'unavailable',
			reason: "This phone couldn't get a push token: Default FirebaseApp is not initialized",
		});
	});

	it('reports notifications the person refused', async () => {
		requestPermissions.mockResolvedValue({ granted: false } as never);

		expect(await requestPushToken()).toEqual({ status: 'denied' });
	});
});
