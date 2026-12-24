import { beforeEach, describe, expect, it } from 'vitest';
import { decodeBase64Url } from '@/features/sync-encryption/lib/base64url';
import {
	generateSyncKey,
	getClipCipherKey,
	getKeyId,
} from '@/features/sync-encryption/lib/sync-key';
import { useSyncEncryptionStore } from '@/features/sync-encryption/sync-encryption-store';
import { getTileSealing } from '../lib/get-tile-sealing';

describe('the Send clipboard tile sealing', () => {
	beforeEach(() =>
		useSyncEncryptionStore.setState({
			localKey: null,
			turnedOffHere: false,
			account: { state: 'unknown' },
		}),
	);

	it('is not ready while this phone has no usable key', () => {
		useSyncEncryptionStore.setState({ account: { state: 'on', keyId: 'other-key' } });
		expect(getTileSealing()).toEqual({ mode: 'not-ready' });
	});

	it('is not ready when only the server says encryption is off', () => {
		useSyncEncryptionStore.setState({ account: { state: 'off' } });
		expect(getTileSealing()).toEqual({ mode: 'not-ready' });
	});

	it('sends plain text when encryption was turned off on this phone', () => {
		useSyncEncryptionStore.setState({ account: { state: 'off' }, turnedOffHere: true });
		expect(getTileSealing()).toEqual({ mode: 'plain' });
	});

	it('hands over the derived clip key, not the sync key', () => {
		const key = generateSyncKey();
		useSyncEncryptionStore.setState({
			localKey: key,
			account: { state: 'on', keyId: getKeyId(key) },
		});

		const sealing = getTileSealing();

		expect(sealing).toMatchObject({ mode: 'sealed', keyId: getKeyId(key) });
		const clipKey = sealing.mode === 'sealed' ? decodeBase64Url(sealing.clipKey) : null;
		expect(clipKey).toEqual(getClipCipherKey(key));
		expect(clipKey).not.toEqual(key);
	});
});
