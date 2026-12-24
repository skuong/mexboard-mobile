import { router } from 'expo-router';
import { type ShareIntentFile, useShareIntentContext } from 'expo-share-intent';
import { useEffect } from 'react';
import { useToastStore } from '@/features/toast/toast-store';
import { useFilesToSendStore } from '../files-to-send-store';
import { copyToSendCache } from '../lib/copy-to-send-cache';

/** Copies the shared files into the cache, then opens them on the Send sheet's Files tab. */
async function openSharedFiles(sharedFiles: ShareIntentFile[]) {
	try {
		const files = await Promise.all(
			sharedFiles.map((file) =>
				copyToSendCache({
					uri: file.path,
					name: file.fileName,
					mimeType: file.mimeType || 'application/octet-stream',
				}),
			),
		);
		useFilesToSendStore.getState().addFiles(files);
		router.push({ pathname: '/send', params: { kind: 'files' } });
	} catch (error) {
		console.warn('Reading shared files failed', error);
		useToastStore.getState().showToast({
			title: "Couldn't read the shared files",
			message: 'Try adding them on the Files tab of Send.',
		});
	}
}

/**
 * Opens what was shared to Mexboard from another app in the Send sheet:
 * files on its Files tab, text and links on its Text tab.
 */
export function useSharedContent() {
	const { hasShareIntent, shareIntent, resetShareIntent } = useShareIntentContext();

	useEffect(() => {
		if (!hasShareIntent) return;
		const sharedFiles = shareIntent.files ?? [];
		if (sharedFiles.length > 0) {
			openSharedFiles(sharedFiles);
		} else {
			const text = shareIntent.webUrl ?? shareIntent.text;
			if (text) router.push({ pathname: '/send', params: { text } });
		}
		resetShareIntent();
	}, [hasShareIntent, shareIntent, resetShareIntent]);
}
