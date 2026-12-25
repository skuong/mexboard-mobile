import { Directory, File, Paths } from 'expo-file-system';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useFilesToSendStore } from '@/features/file-transfers/files-to-send-store';
import type { FileToSend } from '@/features/file-transfers/lib/file-to-send';
import { removeLeftoverSendCopies } from '@/features/file-transfers/lib/send-copies';
import { closeSendSheet, openSendSheet } from '../lib/open-and-close-send-sheet';
import { returnToUnfinishedSend } from '../lib/return-to-unfinished-send';
import { keepUnfinishedSend, listUnfinishedFiles } from '../lib/unfinished-send';
import { useSendSheetStore } from '../send-sheet-store';

const { push, takeTextFromTile } = vi.hoisted(() => ({ push: vi.fn(), takeTextFromTile: vi.fn() }));
vi.mock('expo-router', () => ({ router: { push } }));
vi.mock('@/features/quick-send/lib/take-text-from-tile', () => ({ takeTextFromTile }));

function shareFile(name: string): FileToSend {
	const folder = new Directory(Paths.cache, 'outgoing-files', name);
	folder.create();
	const copy = new File(folder, name);
	copy.write('content');
	return { uri: copy.uri, name, size: copy.size, mimeType: 'text/plain' };
}

/** What's left in memory when the phone closes the app and it starts again. */
function restartApp() {
	useSendSheetStore.setState(useSendSheetStore.getInitialState(), true);
	useFilesToSendStore.setState(useFilesToSendStore.getInitialState(), true);
}

describe('signing in during a send', () => {
	beforeEach(() => {
		vi.useRealTimers();
		push.mockClear();
		restartApp();
	});

	it('goes on in the sheet that is still open, without opening another', async () => {
		openSendSheet({ text: 'meeting notes' });
		await keepUnfinishedSend();
		await returnToUnfinishedSend();
		expect(push).not.toHaveBeenCalled();
		expect(useSendSheetStore.getState().text).toBe('meeting notes');
	});

	it('brings the text back after the phone closed the app', async () => {
		openSendSheet({ text: 'meeting notes' });
		await keepUnfinishedSend();
		restartApp();
		await returnToUnfinishedSend();
		expect(push).toHaveBeenCalledWith({
			pathname: '/send',
			params: { kind: 'text', text: 'meeting notes' },
		});
	});

	it('brings shared files back, except ones the phone has cleared', async () => {
		const [report, cleared] = [shareFile('report.txt'), shareFile('cleared.txt')];
		openSendSheet({ kind: 'files' });
		useFilesToSendStore.getState().addFiles([report, cleared]);
		await keepUnfinishedSend();
		restartApp();
		new File(cleared.uri).delete();
		const leftover = shareFile('leftover.txt');
		removeLeftoverSendCopies(listUnfinishedFiles());
		expect(new File(leftover.uri).exists).toBe(false);

		await returnToUnfinishedSend();
		expect(push).toHaveBeenCalledWith({ pathname: '/send', params: { kind: 'files', text: '' } });
		expect(useFilesToSendStore.getState().files).toEqual([report]);
	});

	it('comes back only once', async () => {
		openSendSheet({ text: 'meeting notes' });
		await keepUnfinishedSend();
		restartApp();
		await returnToUnfinishedSend();
		await returnToUnfinishedSend();
		expect(push).toHaveBeenCalledOnce();
	});

	it('forgets it when the sheet is closed instead', async () => {
		const report = shareFile('report.txt');
		openSendSheet({ kind: 'files' });
		useFilesToSendStore.getState().addFiles([report]);
		await keepUnfinishedSend();
		closeSendSheet();
		expect(new File(report.uri).exists).toBe(false);
		await returnToUnfinishedSend();
		expect(push).not.toHaveBeenCalled();
	});

	it('forgets it after a day', async () => {
		vi.useFakeTimers();
		openSendSheet({ text: 'meeting notes' });
		await keepUnfinishedSend();
		restartApp();
		vi.advanceTimersByTime(25 * 60 * 60 * 1000);
		await returnToUnfinishedSend();
		expect(push).not.toHaveBeenCalled();
	});

	it('starts with the text the Send clipboard tile read', () => {
		takeTextFromTile.mockReturnValue('from the tile');
		openSendSheet({ tap: '1798214400000' });
		expect(useSendSheetStore.getState()).toMatchObject({ kind: 'text', text: 'from the tile' });
	});
});
