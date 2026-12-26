import { beforeEach, describe, expect, it, vi } from 'vitest';
import { confirmDeviceRemoval } from '../lib/confirm-device-removal';

const { alert } = vi.hoisted(() => ({ alert: vi.fn() }));
vi.mock('react-native', () => ({ Alert: { alert } }));

type Button = { text: string; onPress?: () => void };

function askToRemove(offersNewKey: boolean) {
	const onRemove = vi.fn();
	confirmDeviceRemoval({ deviceName: 'Old laptop', offersNewKey, onRemove });
	const [title, message, buttons] = alert.mock.lastCall as [string, string, Button[]];
	const press = (text: string) => buttons.find((button) => button.text === text)?.onPress?.();
	return { title, message, labels: buttons.map((button) => button.text), press, onRemove };
}

describe('asking before a device is removed', () => {
	beforeEach(() => alert.mockReset());

	it("says that what is already on the device can't be deleted", () => {
		const { title, message } = askToRemove(true);
		expect(title).toBe('Remove Old laptop?');
		expect(message).toContain("Mexboard can't delete them");
	});

	it('offers a new encryption key when the device may hold the current one', () => {
		const { labels, press, onRemove } = askToRemove(true);
		expect(labels).toEqual(['Cancel', 'Only remove', 'Remove, new key']);
		press('Remove, new key');
		expect(onRemove).toHaveBeenLastCalledWith({ makesNewKey: true });
		press('Only remove');
		expect(onRemove).toHaveBeenLastCalledWith({ makesNewKey: false });
	});

	it("doesn't mention the key when the device can't have it", () => {
		const { labels, message } = askToRemove(false);
		expect(labels).toEqual(['Cancel', 'Remove']);
		expect(message).not.toContain('encryption key');
	});
});
