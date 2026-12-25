import { router } from 'expo-router';
import { useFilesToSendStore } from '@/features/file-transfers/files-to-send-store';
import { useSendSheetStore } from '../send-sheet-store';
import { takeUnfinishedSend } from './unfinished-send';

/**
 * Opens the Send sheet again with what was in it when the person went to sign in, if the phone
 * closed the app meanwhile. Otherwise the sheet is still open under the sign-in screen.
 */
export async function returnToUnfinishedSend(): Promise<void> {
	const unfinishedSend = await takeUnfinishedSend();
	if (!unfinishedSend || useSendSheetStore.getState().isOpen) return;

	const { kind, text, files } = unfinishedSend;
	useFilesToSendStore.getState().addFiles(files);
	router.push({ pathname: '/send', params: { kind, text } });
}
