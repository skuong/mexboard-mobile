import { useClipStore } from '@/features/clipboard/clip-store';
import { copyClipToSystemClipboard } from '@/features/clipboard/lib/copy-clip-to-system-clipboard';
import { getCachedDeviceName } from '@/features/devices/lib/device-name';
import type { ServerMessage, SyncedClip } from '@/features/sync/lib/sync-protocol';
import { tryAutoCopy } from '@/features/sync/lib/try-auto-copy';
import { useToastStore } from '@/features/toast/toast-store';

/** A clip sent while the app is open: save it and, if enabled, copy it right away. */
async function receiveLiveClip(syncedClip: SyncedClip) {
	const clip = await useClipStore.getState().addReceivedClip(syncedClip);
	const senderName = getCachedDeviceName(syncedClip.fromDeviceId);
	const { showToast } = useToastStore.getState();

	if (await tryAutoCopy(clip)) {
		showToast({ title: `Copied from ${senderName}`, message: clip.content });
		return;
	}
	showToast({
		title: `New clip from ${senderName}`,
		message: clip.content,
		action: { label: 'Copy', onPress: () => copyClipToSystemClipboard(clip) },
	});
}

export function handleServerMessage(message: ServerMessage) {
	return receiveLiveClip(message.clip);
}
