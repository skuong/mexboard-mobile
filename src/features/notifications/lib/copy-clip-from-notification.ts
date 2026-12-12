import { useClipStore } from '@/features/clipboard/clip-store';
import { copyClipToSystemClipboard } from '@/features/clipboard/lib/copy-clip-to-system-clipboard';
import { getDeviceDisplayName } from '@/features/devices/lib/get-device-display-name';
import type { SyncedClip } from '@/features/sync/lib/sync-protocol';
import { useToastStore } from '@/features/toast/toast-store';
import { apiFetch } from '@/lib/api-fetch';

export type ClipNotificationData = { clipId: string; createdAt: number };

/**
 * Push notifications carry only the clip's id, so fetch it from the server
 * (it keeps clips for 24 hours), save it and copy it.
 */
export async function copyClipFromNotification(
	sessionToken: string,
	{ clipId, createdAt }: ClipNotificationData,
): Promise<void> {
	const { showToast } = useToastStore.getState();
	const { clips } = await apiFetch<{ clips: SyncedClip[] }>(
		`/api/clips?since=${createdAt - 1}`,
		sessionToken,
	);
	const syncedClip = clips.find((clip) => clip.id === clipId);

	if (!syncedClip) {
		showToast({ title: 'That clip has expired', message: 'Clips are kept for 24 hours.' });
		return;
	}

	const clip = await useClipStore.getState().addClip(syncedClip.content, 'received', syncedClip);
	await copyClipToSystemClipboard(clip);
	showToast({
		title: `Copied from ${getDeviceDisplayName(syncedClip.fromDeviceId)}`,
		message: clip.content,
	});
}
