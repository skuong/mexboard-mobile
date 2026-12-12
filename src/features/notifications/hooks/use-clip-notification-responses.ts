import * as Notifications from 'expo-notifications';
import { useEffect } from 'react';
import { useClipStore } from '@/features/clipboard/clip-store';
import {
	type ClipNotificationData,
	copyClipFromNotification,
} from '@/features/notifications/lib/copy-clip-from-notification';

function readClipNotificationData(
	data: Record<string, unknown> | undefined,
): ClipNotificationData | null {
	if (!data) return null;
	const { clipId, createdAt } = data;
	if (typeof clipId !== 'string' || typeof createdAt !== 'number') return null;
	return { clipId, createdAt };
}

/**
 * Copies the clip when the user taps a clip notification or its Copy button,
 * including when that tap is what launched the app.
 */
export function useClipNotificationResponses(sessionToken: string) {
	const lastResponse = Notifications.useLastNotificationResponse();
	const isHistoryLoaded = useClipStore((state) => state.isHistoryLoaded);

	useEffect(() => {
		if (!lastResponse || !isHistoryLoaded) return;

		const clipData = readClipNotificationData(lastResponse.notification.request.content.data);
		Notifications.clearLastNotificationResponse();
		if (!clipData) return;

		copyClipFromNotification(sessionToken, clipData).catch((error) =>
			console.warn('Copying the clip from a notification failed', error),
		);
	}, [lastResponse, isHistoryLoaded, sessionToken]);
}
