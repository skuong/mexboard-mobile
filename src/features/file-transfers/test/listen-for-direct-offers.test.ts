import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ReceivedRelayMessage } from '@/features/relay/lib/receive-relay';
import { sendRelayMessage } from '@/features/relay/lib/send-relay';
import { listenForDirectOffers } from '../lib/listen-for-direct-offers';
import { receiveFilesDirectly } from '../lib/receive-files-directly';

const relay = vi.hoisted(() => ({
	listener: null as ((message: ReceivedRelayMessage) => void) | null,
}));

vi.mock('@/features/relay/lib/send-relay', () => ({ sendRelayMessage: vi.fn(() => true) }));
vi.mock('@/features/relay/lib/receive-relay', () => ({
	onRelayMessage: (listener: (message: ReceivedRelayMessage) => void) => {
		relay.listener = listener;
	},
}));
vi.mock('../lib/receive-files-directly', () => ({ receiveFilesDirectly: vi.fn() }));

const client = { sessionToken: 'session', deviceId: 'phone' };
const transfer = {
	id: 't-1',
	sealedManifest: 'v1.k.b',
	files: [{ sealedSize: 45, chunkCount: 1 }],
};
const address = {
	addresses: ['192.168.1.5'],
	port: 40_000,
	certificateSha256: 'abc',
	token: 'def',
};
const offer = {
	kind: 'direct-files-offer',
	fromDeviceId: 'laptop',
	toDeviceId: 'phone',
	transfer,
	...address,
};

function replyOfKind(kind: string) {
	return { kind, fromDeviceId: 'phone', toDeviceId: 'laptop', transferId: 't-1' };
}

describe('listenForDirectOffers', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		listenForDirectOffers(client);
	});

	it('receives what a computer offers', async () => {
		vi.mocked(receiveFilesDirectly).mockResolvedValue({ isSettled: true });
		relay.listener?.({ fromDeviceId: 'laptop', body: offer });
		await vi.waitFor(() => expect(receiveFilesDirectly).toHaveBeenCalled());
		expect(receiveFilesDirectly).toHaveBeenCalledWith(client, {
			fromDeviceId: 'laptop',
			toDeviceId: 'phone',
			transfer,
			endpoint: { deviceId: 'laptop', ...address },
		});
	});

	it('tells the computer that it is trying, so the computer waits', async () => {
		vi.mocked(receiveFilesDirectly).mockResolvedValue({ isSettled: true });
		relay.listener?.({ fromDeviceId: 'laptop', body: offer });
		await vi.waitFor(() => expect(receiveFilesDirectly).toHaveBeenCalled());
		expect(vi.mocked(sendRelayMessage).mock.calls).toEqual([
			[replyOfKind('direct-files-trying'), ['laptop']],
		]);
	});

	it('tells the computer why it has to use the server', async () => {
		vi.mocked(receiveFilesDirectly).mockResolvedValue({
			isSettled: false,
			problem: 'vpn-on-phone',
		});
		relay.listener?.({ fromDeviceId: 'laptop', body: offer });
		await vi.waitFor(() => expect(sendRelayMessage).toHaveBeenCalledTimes(2));
		expect(sendRelayMessage).toHaveBeenLastCalledWith(
			{ ...replyOfKind('direct-files-decline'), problem: 'vpn-on-phone' },
			['laptop'],
		);
	});

	it.each([
		['for another phone', { ...offer, toDeviceId: 'tablet' }, 'laptop'],
		['the server gives another sender for', offer, 'desktop'],
		['without a usable address', { ...offer, port: 'here' }, 'laptop'],
		['without files', { ...offer, transfer: { id: 't-1' } }, 'laptop'],
		['about something else', { kind: 'presentation-ended' }, 'laptop'],
	])('ignores an offer %s', (_, body, fromDeviceId) => {
		relay.listener?.({ fromDeviceId, body });
		expect(receiveFilesDirectly).not.toHaveBeenCalled();
	});
});
