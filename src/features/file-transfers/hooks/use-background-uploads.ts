import { useEffect } from 'react';
import { useIsAppInForeground } from '@/hooks/use-is-app-in-foreground';
import { fileUploadModule } from '../lib/file-upload-module';
import { followBackgroundUploads } from '../lib/upload-in-background';

/**
 * Shows how background uploads go while the app is on screen. Coming back to
 * the app reads them again, since Android may have held events back.
 */
export function useBackgroundUploads() {
	const isInForeground = useIsAppInForeground();

	useEffect(() => {
		if (!fileUploadModule || !isInForeground) return;
		followBackgroundUploads(fileUploadModule.getUploads());
		const subscription = fileUploadModule.addListener('onUploadsChange', ({ uploads }) =>
			followBackgroundUploads(uploads),
		);
		return () => subscription.remove();
	}, [isInForeground]);
}
