import { LogOut } from 'lucide-react-native';
import { Alert } from 'react-native';
import { authClient } from '@/features/auth/lib/auth-client';
import { signOut } from '@/features/auth/lib/sign-out';
import { SettingsRow } from '@/features/settings/components/settings-row';

/** Signs out, after asking what should happen to the account's clips and files on this phone. */
export function SignOutRow() {
	const { data: session } = authClient.useSession();
	if (!session) return null;

	const confirmSignOut = () =>
		Alert.alert(
			'Sign out?',
			"This account's clips and files are hidden on this phone until you sign in again. Clips you saved while signed out stay.",
			[
				{ text: 'Cancel', style: 'cancel' },
				{
					text: 'Delete them and sign out',
					style: 'destructive',
					onPress: () => signOut(session, 'delete'),
				},
				{ text: 'Sign out', onPress: () => signOut(session, 'hide') },
			],
		);

	return <SettingsRow icon={LogOut} label="Sign out" onPress={confirmSignOut} />;
}
