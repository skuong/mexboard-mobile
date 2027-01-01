import { LogOut } from 'lucide-react-native';
import { Alert } from 'react-native';
import { authClient } from '@/features/auth/lib/auth-client';
import { signOut } from '@/features/auth/lib/sign-out';
import { SettingsRow } from '@/features/settings/components/settings-row';

export function SignOutRow() {
	const { data: session } = authClient.useSession();
	if (!session) return null;

	const confirmSignOut = () =>
		Alert.alert(
			'Sign out?',
			'Your clips stay in the Inbox, where anyone using this phone can see them. Received files are hidden until you sign in again.',
			[
				{ text: 'Cancel', style: 'cancel' },
				{
					text: 'Delete all and sign out',
					style: 'destructive',
					onPress: () => signOut(session, 'delete'),
				},
				{ text: 'Sign out', onPress: () => signOut(session, 'keep') },
			],
		);

	return <SettingsRow icon={LogOut} label="Sign out" onPress={confirmSignOut} />;
}
