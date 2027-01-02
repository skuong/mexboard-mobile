import { beforeEach, describe, expect, it, vi } from 'vitest';
import { type OutgoingStatus, useFileTransferStore } from '../file-transfer-store';
import { useFilesToSendStore } from '../files-to-send-store';
import type { BackgroundUploadState } from '../lib/file-upload-module';
import { removeSendCopies } from '../lib/send-copies';
import { followBackgroundUploads } from '../lib/upload-in-background';

vi.mock('react-native', () => ({ AppState: { currentState: 'background' } }));
vi.mock('expo-notifications', () => ({}));
vi.mock('../lib/file-transfer-api', () => ({}));
vi.mock('../lib/file-upload-module', () => ({ fileUploadModule: null }));
vi.mock('../lib/send-copies', () => ({ removeSendCopies: vi.fn() }));

const photo = { uri: 'file:///photo.jpg', name: 'photo.jpg', size: 10, mimeType: 'image/jpeg' };
const movie = { uri: 'file:///movie.mp4', name: 'movie.mp4', size: 90, mimeType: 'video/mp4' };

function putTransfer(status: OutgoingStatus) {
	useFileTransferStore.getState().putOutgoing({
		id: 't-1',
		files: [photo, movie],
		totalBytes: 100,
		sentBytes: 0,
		isDirect: false,
		toDeviceIds: ['laptop'],
		target: 'your laptop',
		status,
		deliveries: {},
		directProblems: {},
	});
}

function follow(state: Partial<BackgroundUploadState>) {
	followBackgroundUploads([
		{
			transferId: 't-1',
			status: 'uploading',
			sentBytes: 0,
			isDirect: false,
			directOutcomes: {},
			directProblems: {},
			failure: null,
			...state,
		},
	]);
	return useFileTransferStore.getState().outgoing['t-1'];
}

describe('followBackgroundUploads', () => {
	beforeEach(() => {
		vi.mocked(removeSendCopies).mockClear();
		useFilesToSendStore.getState().clearFiles();
		putTransfer('uploading');
	});

	it('shows progress, and that an upload waits for a connection', () => {
		expect(follow({ status: 'waiting', sentBytes: 40 })).toMatchObject({
			status: 'waiting',
			sentBytes: 40,
		});
	});

	it('shows that a computer has files it took directly', () => {
		const sentDirectly = follow({
			status: 'sent',
			sentBytes: 100,
			isDirect: true,
			directOutcomes: { laptop: 'received' },
		});
		expect(sentDirectly).toMatchObject({ isDirect: true, deliveries: { laptop: 'received' } });
	});

	it('keeps why a computer could not get the files directly', () => {
		const sending = follow({ directProblems: { laptop: 'vpn-on-phone' } });
		expect(sending.directProblems).toEqual({ laptop: 'vpn-on-phone' });
	});

	it('removes the copies of sent files the Send sheet no longer lists', () => {
		useFilesToSendStore.getState().addFiles([photo]);
		expect(follow({ status: 'sent', sentBytes: 100 }).status).toBe('sent');
		expect(removeSendCopies).toHaveBeenCalledWith([movie]);
	});

	it('says why an upload failed and keeps the files for another try', () => {
		const failure = { reason: 'over-limit', httpStatus: 409 };
		expect(follow({ status: 'failed', failure }).failureMessage).toMatch(
			/no room for more waiting files/,
		);
		expect(removeSendCopies).not.toHaveBeenCalled();
	});

	it('leaves alone a transfer that was taken back after it was sent', () => {
		putTransfer('cancelled');
		expect(follow({ status: 'sent', sentBytes: 100 }).status).toBe('cancelled');
	});
});
