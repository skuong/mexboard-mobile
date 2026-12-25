import { authClient, type Session } from '@/features/auth/lib/auth-client';
import { deleteAccountClips } from '@/features/clipboard/lib/clip-database';
import { getDeviceId } from '@/features/devices/lib/device-id';
import { unregisterDevice } from '@/features/devices/lib/unregister-device';
import { deleteReceivedFilesOf } from '@/features/file-transfers/lib/received-files-folder';

/** Signing out also has to work offline, so the server gets only this long to answer. */
const UNREGISTER_TIMEOUT_MS = 3_000;

/** What becomes of the account's clips and files on this phone. Hidden ones return at sign-in. */
export type AccountHistoryChoice = 'hide' | 'delete';

async function unregisterThisPhone(sessionToken: string) {
	try {
		const timeout = new Promise<void>((resolve) => setTimeout(resolve, UNREGISTER_TIMEOUT_MS));
		await Promise.race([unregisterDevice(sessionToken, await getDeviceId()), timeout]);
	} catch (error) {
		console.warn('Could not take this phone off the account', error);
	}
}

/**
 * Signs out and takes this phone off the account's devices. The app stays open without an
 * account; SignedInServices then forgets what it knew about this one.
 */
export async function signOut({ session, user }: Session, accountHistory: AccountHistoryChoice) {
	// While still signed in, since the server only lets the account do this.
	await unregisterThisPhone(session.token);
	// The session is gone from this phone even if the server can't be told.
	await authClient.signOut().catch((error) => console.warn('Could not end the session', error));
	if (accountHistory === 'hide') return;
	await deleteAccountClips(user.id);
	deleteReceivedFilesOf(user.id);
}
