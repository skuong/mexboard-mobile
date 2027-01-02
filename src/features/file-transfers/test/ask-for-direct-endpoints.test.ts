import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ReceivedRelayMessage } from '@/features/relay/lib/receive-relay';
import { sendRelayMessage } from '@/features/relay/lib/send-relay';
import { waitForSyncConnection } from '@/features/sync/lib/wait-for-sync-connection';
import { useSyncStore } from '@/features/sync/sync-store';
import { askForDirectEndpoints } from '../lib/ask-for-direct-endpoints';

const relay = vi.hoisted(() => ({
	listener: null as ((message: ReceivedRelayMessage) => void) | null,
}));

vi.mock('@/features/relay/lib/send-relay', () => ({ sendRelayMessage: vi.fn(() => true) }));
vi.mock('@/features/sync/lib/wait-for-sync-connection', () => ({ waitForSyncConnection: vi.fn() }));
vi.mock('@/features/relay/lib/receive-relay', () => ({
	onRelayMessage: (listener: (message: ReceivedRelayMessage) => void) => {
		relay.listener = listener;
		return () => {
			relay.listener = null;
		};
	},
}));

const transfer = {
	id: 't-1',
	sealedManifest: 'v1.k.b',
	files: [{ sealedSize: 45, chunkCount: 1 }],
};
const accept = {
	kind: 'direct-files-accept',
	fromDeviceId: 'laptop',
	toDeviceId: 'phone',
	transferId: 't-1',
	addresses: ['192.168.1.5'],
	port: 40_000,
	certificateSha256: 'abc',
	token: 'def',
};
const laptopEndpoint = {
	deviceId: 'laptop',
	addresses: ['192.168.1.5'],
	port: 40_000,
	certificateSha256: 'abc',
	token: 'def',
};

async function ask(computerIds: string[]) {
	const endpoints = askForDirectEndpoints('phone', computerIds, transfer);
	await vi.advanceTimersByTimeAsync(0);
	return { endpoints };
}

function answer(body: unknown, fromDeviceId = 'laptop') {
	relay.listener?.({ fromDeviceId, body });
}

describe('askForDirectEndpoints', () => {
	beforeEach(() => {
		vi.useFakeTimers();
		vi.mocked(sendRelayMessage).mockClear();
		vi.mocked(waitForSyncConnection).mockResolvedValue(true);
		useSyncStore.setState({ status: 'live' });
	});
	afterEach(() => vi.useRealTimers());

	it('asks each computer by name and returns once all have answered', async () => {
		const { endpoints } = await ask(['laptop', 'desktop']);
		expect(sendRelayMessage).toHaveBeenCalledWith(
			{ kind: 'direct-files-ask', fromDeviceId: 'phone', toDeviceId: 'laptop', transfer },
			['laptop'],
		);
		expect(sendRelayMessage).toHaveBeenCalledTimes(2);

		answer(accept);
		answer({ ...accept, kind: 'direct-files-decline', fromDeviceId: 'desktop' }, 'desktop');
		expect(await endpoints).toEqual([laptopEndpoint]);
		expect(relay.listener).toBeNull();
	});

	it('goes on without a computer that stays silent', async () => {
		const { endpoints } = await ask(['laptop', 'old-app']);
		answer(accept);
		await vi.advanceTimersByTimeAsync(4000);
		expect(await endpoints).toEqual([laptopEndpoint]);
	});

	it('waits for an answer that a slow connection holds up', async () => {
		const { endpoints } = await ask(['laptop']);
		await vi.advanceTimersByTimeAsync(3500);
		answer(accept);
		expect(await endpoints).toEqual([laptopEndpoint]);
	});

	it('stops waiting when the connection closes, since no answer can arrive', async () => {
		const { endpoints } = await ask(['laptop', 'desktop']);
		answer(accept);
		useSyncStore.setState({ status: 'offline' });
		expect(await endpoints).toEqual([laptopEndpoint]);
		expect(relay.listener).toBeNull();
	});

	it('asks nobody without a connection', async () => {
		vi.mocked(waitForSyncConnection).mockResolvedValue(false);
		const { endpoints } = await ask(['laptop']);
		expect(await endpoints).toEqual([]);
		expect(sendRelayMessage).not.toHaveBeenCalled();
	});

	it.each([
		['about another transfer', { ...accept, transferId: 't-2' }, 'laptop'],
		['for another phone', { ...accept, toDeviceId: 'tablet' }, 'laptop'],
		['the server gives another sender for', accept, 'desktop'],
		['without a usable address', { ...accept, addresses: 'here' }, 'laptop'],
		['about something else', { kind: 'presentation-ended' }, 'laptop'],
	])('ignores an answer %s', async (_, body, sender) => {
		const { endpoints } = await ask(['laptop', 'desktop']);
		answer(body, sender);
		await vi.advanceTimersByTimeAsync(4000);
		expect(await endpoints).toEqual([]);
	});

	it('asks nobody when there is nobody to ask', async () => {
		expect(await askForDirectEndpoints('phone', [], transfer)).toEqual([]);
		expect(sendRelayMessage).not.toHaveBeenCalled();
	});
});
