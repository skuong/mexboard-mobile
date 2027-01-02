import { leaveAccountDeletedElsewhere } from '@/features/account-deletion/lib/leave-account-deleted-elsewhere';
import { leaveRemovedAccount } from '@/features/auth/lib/leave-removed-account';
import { useClipStore } from '@/features/clipboard/clip-store';
import { copyClipToSystemClipboard } from '@/features/clipboard/lib/copy-clip-to-system-clipboard';
import { getCachedDeviceName } from '@/features/devices/lib/device-name';
import { handleFileMessage } from '@/features/file-transfers/lib/handle-file-message';
import { receiveRelay } from '@/features/relay/lib/receive-relay';
import { describeClipRejection } from '@/features/sync/lib/describe-clip-rejection';
import type { ServerMessage, SyncedClip } from '@/features/sync/lib/sync-protocol';
import { tryAutoCopy } from '@/features/sync/lib/try-auto-copy';
import { useKeyRequestPromptStore } from '@/features/sync-encryption/key-request-prompt-store';
import { toKeyRequestPrompt } from '@/features/sync-encryption/lib/answer-key-requests';
import { openIncomingClip } from '@/features/sync-encryption/lib/encrypt-synced-clips';
import { recordAccountKeyId } from '@/features/sync-encryption/lib/record-account-key-id';
import { getUsableSyncKey } from '@/features/sync-encryption/sync-encryption-store';
import { useToastStore } from '@/features/toast/toast-store';

const canApproveKeyRequests = () => getUsableSyncKey() !== null;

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
	switch (message.type) {
		case 'clip': {
			const clip = openIncomingClip(message.clip);
			return clip ? receiveLiveClip(clip) : undefined;
		}
		case 'encryption':
			recordAccountKeyId(message.keyId).catch((error: unknown) =>
				console.error('Failed to record the encryption setting', error),
			);
			return;
		case 'clip-rejected':
			return useToastStore.getState().showToast({
				title: "That clip wasn't sent",
				message: describeClipRejection(message.reason),
			});
		case 'key-request':
			if (!canApproveKeyRequests()) return;
			return useKeyRequestPromptStore.getState().addPrompt(toKeyRequestPrompt(message.request));
		case 'key-request-closed':
			return useKeyRequestPromptStore.getState().removePrompt(message.id);
		case 'device-removed':
			return message.wasAccountDeleted ? leaveAccountDeletedElsewhere() : leaveRemovedAccount();
		case 'relay':
			return receiveRelay(message.fromDeviceId, message.payload);
		case 'file-offer':
		case 'file-withdrawn':
		case 'file-delivery':
			return handleFileMessage(message);
	}
}
