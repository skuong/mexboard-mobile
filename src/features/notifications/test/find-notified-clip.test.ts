import { beforeEach, describe, expect, it } from 'vitest';
import type { SyncedClip } from '@/features/sync/lib/sync-protocol';
import { sealClip } from '@/features/sync-encryption/lib/sealed-clip';
import { generateSyncKey, getKeyId, type SyncKey } from '@/features/sync-encryption/lib/sync-key';
import { useSyncEncryptionStore } from '@/features/sync-encryption/sync-encryption-store';
import { findNotifiedClip } from '../lib/find-notified-clip';

function sealedClipFor(key: SyncKey): SyncedClip {
	return {
		id: 'clip-1',
		content: sealClip(key, 'hello'),
		encrypted: true,
		fromDeviceId: 'laptop',
		createdAt: 1,
	};
}

describe('findNotifiedClip', () => {
	let key: SyncKey;

	beforeEach(() => {
		key = generateSyncKey();
		useSyncEncryptionStore.setState({
			localKey: key,
			turnedOffHere: false,
			account: { state: 'on', keyId: getKeyId(key) },
		});
	});

	it('opens the clip the notification named', () => {
		const lookup = findNotifiedClip([sealedClipFor(key)], 'clip-1');

		expect(lookup).toMatchObject({ status: 'found', clip: { content: 'hello' } });
	});

	it('calls the clip expired only when the server no longer lists it', () => {
		expect(findNotifiedClip([sealedClipFor(key)], 'clip-2')).toEqual({ status: 'expired' });
	});

	it('calls a listed clip unreadable while the account encryption is still unknown', () => {
		useSyncEncryptionStore.setState({ account: { state: 'unknown' } });

		expect(findNotifiedClip([sealedClipFor(key)], 'clip-1')).toEqual({ status: 'unreadable' });
	});

	it('calls a listed clip unreadable when this phone lacks its key', () => {
		const otherKey = generateSyncKey();

		expect(findNotifiedClip([sealedClipFor(otherKey)], 'clip-1')).toEqual({
			status: 'unreadable',
		});
	});
});
