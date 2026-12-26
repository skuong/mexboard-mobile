import { beforeEach, describe, expect, it, vi } from 'vitest';

const storage = vi.hoisted(() => new Map<string, string>());

vi.mock('expo-sqlite/kv-store', () => ({
	default: {
		getItem: (key: string) => storage.get(key) ?? null,
		setItem: (key: string, value: string) => storage.set(key, value),
		removeItem: (key: string) => storage.delete(key),
	},
}));

async function openWithSaved(state: object) {
	storage.set('mexboard-settings', JSON.stringify({ state, version: 0 }));
	const { useSettingsStore } = await import('../settings-store');
	return useSettingsStore.getState();
}

describe('settings saved by an older app', () => {
	beforeEach(() => vi.resetModules());

	it('keeps files off the network for a user who turned it off', async () => {
		const settings = await openWithSaved({ sendFilesDirectly: false, themePreference: 'dark' });
		expect(settings).toMatchObject({ shareFilesDirectly: false, themePreference: 'dark' });
		expect(settings).not.toHaveProperty('sendFilesDirectly');
	});

	it('shares files directly when the app had no such setting yet', async () => {
		expect((await openWithSaved({ hapticsEnabled: false })).shareFilesDirectly).toBe(true);
	});
});
