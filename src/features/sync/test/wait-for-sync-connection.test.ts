import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { waitForSyncConnection } from '../lib/wait-for-sync-connection';
import { useSyncStore } from '../sync-store';

const app = vi.hoisted(() => ({ onStateChange: null as ((state: string) => void) | null }));

vi.mock('react-native', () => ({
	AppState: {
		addEventListener: (_: string, listener: (state: string) => void) => {
			app.onStateChange = listener;
			return {
				remove: () => {
					app.onStateChange = null;
				},
			};
		},
	},
}));

describe('waitForSyncConnection', () => {
	beforeEach(() => {
		vi.useFakeTimers();
		useSyncStore.setState({ status: 'offline' });
	});
	afterEach(() => vi.useRealTimers());

	it('does not wait when the phone is connected', async () => {
		useSyncStore.setState({ status: 'live' });
		expect(await waitForSyncConnection()).toBe(true);
		expect(app.onStateChange).toBeNull();
	});

	it('waits for the connection that opens after the user picked files in another app', async () => {
		const isConnected = waitForSyncConnection();
		await vi.advanceTimersByTimeAsync(2000);
		useSyncStore.setState({ status: 'connecting' });
		useSyncStore.setState({ status: 'live' });
		expect(await isConnected).toBe(true);
		expect(app.onStateChange).toBeNull();
	});

	it('gives up after 3 seconds', async () => {
		const isConnected = waitForSyncConnection();
		await vi.advanceTimersByTimeAsync(3000);
		expect(await isConnected).toBe(false);
	});

	it('gives up at once when the user leaves the app, which closes the connection', async () => {
		const isConnected = waitForSyncConnection();
		app.onStateChange?.('background');
		expect(await isConnected).toBe(false);
	});
});
