import { router } from 'expo-router';
import { useShareIntentContext } from 'expo-share-intent';
import { useEffect } from 'react';
import { useToastStore } from '@/features/toast/toast-store';
import { useFilesToSendStore } from '../files-to-send-store';
import { copyToSendCache } from '../lib/copy-to-send-cache';

/**
 * Opens what was shared to Mexboard from another app: files go to the Send
 * files screen, text and links to the Send clip screen.
 */
export function useSharedContent() {
	const { hasShareIntent, shareIntent, resetShareIntent } = useShareIntentContext();

	useEffect(() => {
		if (!hasShareIntent) return;
		const sharedFiles = shareIntent.files ?? [];
		if (sharedFiles.length > 0) {
			try {
				const files = sharedFiles.map((file) =>
					copyToSendCache({
						uri: file.path,
						name: file.fileName,
						mimeType: file.mimeType || 'application/octet-stream',
					}),
				);
				useFilesToSendStore.getState().addFiles(files);
				router.push('/send-files');
			} catch (error) {
				console.warn('Reading shared files failed', error);
				useToastStore.getState().showToast({
					title: "Couldn't read the shared files",
					message: 'Try adding them from Send files.',
				});
			}
		} else {
			const text = shareIntent.webUrl ?? shareIntent.text;
			if (text) router.push({ pathname: '/send', params: { text } });
		}
		resetShareIntent();
	}, [hasShareIntent, shareIntent, resetShareIntent]);
}
