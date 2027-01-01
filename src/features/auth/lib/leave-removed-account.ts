import { Alert } from 'react-native';
import { authClient } from '@/features/auth/lib/auth-client';

/** A removed phone may be lost, so unlike signing out on it, this leaves the account's clips hidden. */
export async function leaveRemovedAccount() {
	await authClient.signOut().catch((error) => console.warn('Could not end the session', error));
	Alert.alert(
		'This phone was removed from your account',
		'It no longer syncs. Sign in again if you still want to use it with your account.',
	);
}
