import { Alert } from 'react-native';
import { getSignedInAccountId } from '@/features/auth/lib/get-signed-in-account-id';
import { leaveDeletedAccount } from './leave-deleted-account';

export async function leaveAccountDeletedElsewhere() {
	const accountId = getSignedInAccountId();
	if (!accountId) return;
	await leaveDeletedAccount(accountId, 'keep');
	Alert.alert(
		'Your account was deleted',
		'It was deleted from another device or on mexboard.com, so this phone is signed out. Your clips are still here.',
	);
}
