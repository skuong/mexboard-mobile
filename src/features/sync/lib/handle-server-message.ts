import { useClipStore } from '@/features/clipboard/clip-store';
import { copyClipToSystemClipboard } from '@/features/clipboard/lib/copy-clip-to-system-clipboard';
import { getDeviceDisplayName } from '@/features/devices/lib/get-device-display-name';
import type { ServerMessage, SyncedClip } from '@/features/sync/lib/sync-protocol';
import { tryAutoCopy } from '@/features/sync/lib/try-auto-copy';
import { useToastStore } from '@/features/toast/toast-store';

function saveReceivedClip(syncedClip: SyncedClip) {
	return useClipStore.getState().addClip(syncedClip.content, 'received', syncedClip);
}

/** A clip sent while the app is open: save it and, if enabled, copy it right away. */
async function receiveLiveClip(syncedClip: SyncedClip) {
	const clip = await saveReceivedClip(syncedClip);
	const senderName = getDeviceDisplayName(syncedClip.fromDeviceId);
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

/**
 * Clips that arrived while the app was closed. All are saved; only the newest is copied,
 * so an older clip never replaces something newer on the clipboard.
 */
async function receiveMissedClips(syncedClips: SyncedClip[]) {
	const knownIds = new Set(useClipStore.getState().clips.map((clip) => clip.id));
	const newClips = syncedClips.filter((clip) => !knownIds.has(clip.id));
	if (newClips.length === 0) return;

	// Oldest first, so the last one saved is the newest.
	let newestClip = await saveReceivedClip(newClips[0]);
	for (const syncedClip of newClips.slice(1)) newestClip = await saveReceivedClip(syncedClip);
	const wasCopied = await tryAutoCopy(newestClip);
	const count = newClips.length === 1 ? '1 clip' : `${newClips.length} clips`;

	useToastStore.getState().showToast({
		title: `${count} arrived while you were away`,
		message: wasCopied ? 'The newest one is on your clipboard.' : undefined,
	});
}

export function handleServerMessage(message: ServerMessage) {
	if (message.type === 'clip') return receiveLiveClip(message.clip);
	return receiveMissedClips(message.clips);
}
