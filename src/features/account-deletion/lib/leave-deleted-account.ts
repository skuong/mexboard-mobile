import { authClient } from '@/features/auth/lib/auth-client';
import { useClipStore } from '@/features/clipboard/clip-store';
import {
	deleteVisibleClips,
	keepClipsWithoutAccount,
} from '@/features/clipboard/lib/clip-database';
import { deleteReceivedFilesOf } from '@/features/file-transfers/lib/received-files-folder';

export type ClipsAfterDeletion = 'keep' | 'delete';

export async function leaveDeletedAccount(
	accountId: string,
	clipsAfterDeletion: ClipsAfterDeletion,
) {
	if (clipsAfterDeletion === 'keep') {
		await keepClipsWithoutAccount(accountId);
	} else {
		await deleteVisibleClips(accountId);
	}
	deleteReceivedFilesOf(accountId);
	await authClient.signOut().catch((error) => console.warn('Could not clear the sign-in', error));
	await useClipStore.getState().loadHistory(null);
}
