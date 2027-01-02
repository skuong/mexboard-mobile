import * as Notifications from 'expo-notifications';
import { useEffect } from 'react';
import { useIsHistoryLoaded } from '@/features/clipboard/hooks/use-is-history-loaded';
import {
	type ClipNotificationData,
	copyClipFromNotification,
} from '@/features/notifications/lib/copy-clip-from-notification';
import { useSyncEncryptionStore } from '@/features/sync-encryption/sync-encryption-store';

function readClipNotificationData(
	data: Record<string, unknown> | undefined,
): ClipNotificationData | null {
	if (!data) return null;
	const { clipId, createdAt } = data;
	if (typeof clipId !== 'string' || typeof createdAt !== 'number') return null;
	return { clipId, createdAt };
}

export function useClipNotificationResponses(sessionToken: string) {
	const lastResponse = Notifications.useLastNotificationResponse();
	const isHistoryLoaded = useIsHistoryLoaded();
	const isAccountEncryptionKnown = useSyncEncryptionStore(
		(state) => state.account.state !== 'unknown',
	);

	useEffect(() => {
		if (!lastResponse || !isHistoryLoaded || !isAccountEncryptionKnown) return;

		const clipData = readClipNotificationData(lastResponse.notification.request.content.data);
		Notifications.clearLastNotificationResponse();
		if (!clipData) return;

		copyClipFromNotification(sessionToken, clipData).catch((error) =>
			console.warn('Copying the clip from a notification failed', error),
		);
	}, [lastResponse, isHistoryLoaded, isAccountEncryptionKnown, sessionToken]);
}
