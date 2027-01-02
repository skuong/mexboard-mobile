import { useClipStore } from '@/features/clipboard/clip-store';
import { copyClipToSystemClipboard } from '@/features/clipboard/lib/copy-clip-to-system-clipboard';
import { getCachedDeviceName } from '@/features/devices/lib/device-name';
import type { SyncedClip } from '@/features/sync/lib/sync-protocol';
import { useToastStore } from '@/features/toast/toast-store';
import { apiFetch } from '@/lib/api-fetch';
import { findNotifiedClip } from './find-notified-clip';

export type ClipNotificationData = { clipId: string; createdAt: number };

export async function copyClipFromNotification(
	sessionToken: string,
	{ clipId, createdAt }: ClipNotificationData,
): Promise<void> {
	const { showToast } = useToastStore.getState();
	const { clips } = await apiFetch<{ clips: SyncedClip[] }>(
		`/api/clips?since=${createdAt - 1}&supports=sealed-clips`,
		sessionToken,
	);
	const notifiedClip = findNotifiedClip(clips, clipId);

	if (notifiedClip.status === 'expired') {
		showToast({ title: 'That clip has expired', message: 'Clips are kept for 24 hours.' });
		return;
	}
	if (notifiedClip.status === 'unreadable') {
		showToast({
			title: "This phone couldn't open that clip",
			message: "It's encrypted with a key this phone doesn't have yet.",
		});
		return;
	}

	const clip = await useClipStore.getState().addReceivedClip(notifiedClip.clip);
	await copyClipToSystemClipboard(clip);
	showToast({
		title: `Copied from ${getCachedDeviceName(notifiedClip.clip.fromDeviceId)}`,
		message: clip.content,
	});
}
