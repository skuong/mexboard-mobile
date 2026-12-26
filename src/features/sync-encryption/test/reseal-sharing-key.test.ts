import { beforeEach, describe, expect, it, vi } from 'vitest';
import { resealSharingKey } from '../lib/reseal-sharing-key';
import { openText, sealText } from '../lib/sealed-text';
import { generateSyncKey, getKeyId } from '../lib/sync-key';

const { apiFetch } = vi.hoisted(() => ({ apiFetch: vi.fn() }));
vi.mock('@/lib/api-fetch', () => ({ apiFetch }));

const oldKey = generateSyncKey();
const newKey = generateSyncKey();
const storedKey = {
	publicKey: 'public-half',
	keyId: 'sharing-key-1',
	sealedPrivateKey: sealText(oldKey, 'sharing-key', 'private-half'),
	syncKeyId: getKeyId(oldKey),
};

describe('keeping the sharing key after the encryption key is replaced', () => {
	beforeEach(() => apiFetch.mockReset());

	it('saves the same sharing key, sealed with the new encryption key', async () => {
		apiFetch.mockResolvedValueOnce({ sharingKey: storedKey }).mockResolvedValueOnce({});
		await resealSharingKey('token', { oldKey, newKey });

		const [path, , init] = apiFetch.mock.calls[1];
		const saved = JSON.parse(init.body);
		expect([path, init.method]).toEqual(['/api/sharing-key', 'PUT']);
		expect(saved).toMatchObject({
			publicKey: 'public-half',
			keyId: 'sharing-key-1',
			syncKeyId: getKeyId(newKey),
		});
		expect(openText(newKey, 'sharing-key', saved.sealedPrivateKey)).toBe('private-half');
	});

	it.each([
		['there is no sharing key', null],
		['another encryption key sealed it', { ...storedKey, syncKeyId: getKeyId(generateSyncKey()) }],
	])('changes nothing when %s', async (_, sharingKey) => {
		apiFetch.mockResolvedValueOnce({ sharingKey });
		await resealSharingKey('token', { oldKey, newKey });
		expect(apiFetch).toHaveBeenCalledOnce();
	});
});
