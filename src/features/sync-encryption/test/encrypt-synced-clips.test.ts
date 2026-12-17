import { beforeEach, describe, expect, it } from 'vitest';
import { openIncomingClip, prepareOutgoingClip } from '../lib/encrypt-synced-clips';
import { generateSyncKey, getKeyId } from '../lib/sync-key';
import { useSyncEncryptionStore } from '../sync-encryption-store';

const plainClip = {
	id: 'clip-1',
	content: 'hello',
	encrypted: false,
	fromDeviceId: 'laptop',
	createdAt: 1,
};

function useEncryptionWithNewKey() {
	const key = generateSyncKey();
	useSyncEncryptionStore.setState({
		localKey: key,
		account: { state: 'on', keyId: getKeyId(key) },
	});
	return key;
}

describe('synced clip encryption', () => {
	beforeEach(() =>
		useSyncEncryptionStore.setState({
			localKey: null,
			unconfirmedKey: null,
			turnedOffHere: false,
			account: { state: 'unknown' },
		}),
	);

	it('sends nothing while the setting is unknown', () => {
		expect(prepareOutgoingClip('hello')).toBeNull();
	});

	it('sends plain text when encryption was turned off on this phone', () => {
		useSyncEncryptionStore.setState({ account: { state: 'off' }, turnedOffHere: true });
		expect(prepareOutgoingClip('hello')).toEqual({ content: 'hello', encrypted: false });
		expect(openIncomingClip(plainClip)).toEqual(plainClip);
	});

	it('sends and accepts no plain text when only the server says encryption is off', () => {
		useEncryptionWithNewKey();
		useSyncEncryptionStore.setState({ account: { state: 'off' } });
		expect(prepareOutgoingClip('hello')).toBeNull();
		expect(openIncomingClip(plainClip)).toBeNull();
	});

	it('seals and opens a clip with the same key', () => {
		useEncryptionWithNewKey();
		const outgoing = prepareOutgoingClip('hello');
		expect(outgoing?.encrypted).toBe(true);
		const opened = openIncomingClip({
			...plainClip,
			content: outgoing?.content ?? '',
			encrypted: true,
		});
		expect(opened?.content).toBe('hello');
	});

	it('drops plain text while encryption is on', () => {
		useEncryptionWithNewKey();
		expect(openIncomingClip(plainClip)).toBeNull();
	});

	it('drops a clip sealed with another key', () => {
		useEncryptionWithNewKey();
		const sealed = prepareOutgoingClip('hello')?.content ?? '';
		useEncryptionWithNewKey();
		expect(openIncomingClip({ ...plainClip, content: sealed, encrypted: true })).toBeNull();
	});

	it('sends nothing while waiting for approval', () => {
		useSyncEncryptionStore.setState({
			localKey: null,
			account: { state: 'on', keyId: 'someone-elses-key-id00' },
		});
		expect(prepareOutgoingClip('hello')).toBeNull();
	});
});
