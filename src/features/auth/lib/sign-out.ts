import { authClient, type Session } from '@/features/auth/lib/auth-client';
import { useClipStore } from '@/features/clipboard/clip-store';
import {
	deleteVisibleClips,
	keepClipsWithoutAccount,
} from '@/features/clipboard/lib/clip-database';
import { getDeviceId } from '@/features/devices/lib/device-id';
import { removeUserDevice } from '@/features/devices/lib/remove-user-device';
import { deleteReceivedFilesOf } from '@/features/file-transfers/lib/received-files-folder';

const REMOVE_TIMEOUT_MS = 3_000;

export type ClipsAfterSignOut = 'keep' | 'delete';

async function removeThisPhone(sessionToken: string) {
	try {
		const timeout = new Promise<void>((resolve) => setTimeout(resolve, REMOVE_TIMEOUT_MS));
		await Promise.race([removeUserDevice(sessionToken, await getDeviceId()), timeout]);
	} catch (error) {
		console.warn('Could not take this phone off the account', error);
	}
}

export async function signOut({ session, user }: Session, clipsAfterSignOut: ClipsAfterSignOut) {
	await removeThisPhone(session.token);
	await authClient.signOut().catch((error) => console.warn('Could not end the session', error));
	if (clipsAfterSignOut === 'keep') {
		await keepClipsWithoutAccount(user.id);
	} else {
		await deleteVisibleClips(user.id);
		deleteReceivedFilesOf(user.id);
	}
	await useClipStore.getState().loadHistory(null);
}
