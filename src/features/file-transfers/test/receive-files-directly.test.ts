import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useFileTransferStore } from '../file-transfer-store';
import type { DirectOffer } from '../lib/direct-messages';
import { fetchWaitingOffers } from '../lib/handle-file-message';
import { receiveFilesDirectly } from '../lib/receive-files-directly';
import { deleteTransferFolder } from '../lib/received-files-folder';
import { stopRunningTransfer } from '../lib/running-transfers';

const phone = vi.hoisted(() => ({
	settings: { shareFilesDirectly: true, autoDownloadSmallFiles: true },
	isOnLocalNetwork: true,
	reportProgress: null as
		| ((progress: { transferId: string; receivedBytes: number }) => void)
		| null,
	native: { receive: vi.fn(), stop: vi.fn() },
}));

vi.mock('@/features/settings/settings-store', () => ({
	useSettingsStore: { getState: () => phone.settings },
}));
vi.mock('../lib/is-on-local-network', () => ({ isOnLocalNetwork: () => phone.isOnLocalNetwork }));
vi.mock('../lib/handle-file-message', () => ({ fetchWaitingOffers: vi.fn() }));
vi.mock('../lib/received-files-folder', () => ({
	deleteTransferFolder: vi.fn(),
	saveTransferDetails: vi.fn(),
}));
vi.mock('../lib/choose-destinations', () => ({
	chooseDestinations: () => [{ uri: 'file:///received/t-1/movie.mp4' }],
}));
vi.mock('../lib/open-file-offer', () => ({
	openFileOffer: (offer: { id: string; fromDeviceId: string }) => ({
		id: offer.id,
		fromDeviceId: offer.fromDeviceId,
		files: [{ name: 'movie.mp4', size: 9, mimeType: 'video/mp4', key: 'abc' }],
		totalBytes: 9,
		receivedBytes: 0,
		status: 'offered',
		savedUris: [],
		receivedAt: null,
	}),
}));
vi.mock('../lib/direct-download-module', () => ({
	directDownloadModule: {
		...phone.native,
		addListener: (_: string, listener: typeof phone.reportProgress) => {
			phone.reportProgress = listener;
			return {
				remove: () => {
					phone.reportProgress = null;
				},
			};
		},
	},
}));

const client = { sessionToken: 'session', deviceId: 'phone' };
const endpoint = {
	deviceId: 'laptop',
	addresses: ['192.168.1.5'],
	port: 40_000,
	certificateSha256: 'abc',
	token: 'def',
};
const offer: DirectOffer = {
	fromDeviceId: 'laptop',
	toDeviceId: 'phone',
	transfer: { id: 't-1', sealedManifest: 'v1.k.b', files: [{ sealedSize: 49, chunkCount: 1 }] },
	endpoint,
};
const listed = () => useFileTransferStore.getState().incoming['t-1'];

describe('receiveFilesDirectly', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		phone.settings = { shareFilesDirectly: true, autoDownloadSmallFiles: true };
		phone.isOnLocalNetwork = true;
		useFileTransferStore.setState({ incoming: {} });
	});

	it('lists the files once the computer is reached, and keeps them', async () => {
		phone.native.receive.mockImplementation(async () => {
			expect(listed()).toBeUndefined();
			phone.reportProgress?.({ transferId: 't-1', receivedBytes: 4 });
			expect(listed()).toMatchObject({ status: 'downloading', isDirect: true, receivedBytes: 4 });
			return 'received';
		});
		expect(await receiveFilesDirectly(client, offer)).toEqual({ isSettled: true });
		expect(phone.native.receive).toHaveBeenCalledWith({
			transferId: 't-1',
			endpoint,
			files: [{ uri: 'file:///received/t-1/movie.mp4', size: 9, key: 'abc', isCompressed: false }],
		});
		expect(listed()).toMatchObject({
			status: 'received',
			receivedBytes: 9,
			savedUris: ['file:///received/t-1/movie.mp4'],
		});
		expect(phone.reportProgress).toBeNull();
	});

	it('leaves no trace of a computer it cannot reach', async () => {
		phone.native.receive.mockResolvedValue('vpn-on-phone');
		expect(await receiveFilesDirectly(client, offer)).toEqual({
			isSettled: false,
			problem: 'vpn-on-phone',
		});
		expect(listed()).toBeUndefined();
		expect(deleteTransferFolder).toHaveBeenCalledWith('t-1');
	});

	it('looks for the files on the server when the transfer breaks off', async () => {
		phone.native.receive.mockImplementation(async () => {
			phone.reportProgress?.({ transferId: 't-1', receivedBytes: 4 });
			throw new Error('connection reset');
		});
		expect(await receiveFilesDirectly(client, offer)).toEqual({
			isSettled: false,
			problem: 'broken-off',
		});
		expect(listed()).toBeUndefined();
		expect(fetchWaitingOffers).toHaveBeenCalledWith(client);
	});

	it('does not ask the server for files the user stopped', async () => {
		phone.native.receive.mockImplementation(async () => {
			stopRunningTransfer('t-1');
			expect(phone.native.stop).toHaveBeenCalledWith('t-1');
			return 'stopped';
		});
		expect(await receiveFilesDirectly(client, offer)).toEqual({ isSettled: true });
		expect(listed()).toBeUndefined();
	});

	it.each([
		['the user turned it off', () => (phone.settings.shareFilesDirectly = false)],
		['files wait for the user', () => (phone.settings.autoDownloadSmallFiles = false)],
		['the phone has only mobile data', () => (phone.isOnLocalNetwork = false)],
	])('leaves it to the server when %s', async (_, prepare) => {
		prepare();
		expect(await receiveFilesDirectly(client, offer)).toEqual({ isSettled: false });
		expect(phone.native.receive).not.toHaveBeenCalled();
	});
});
