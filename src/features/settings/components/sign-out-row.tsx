import { LogOut } from 'lucide-react-native';
import { authClient } from '@/features/auth/lib/auth-client';
import { SettingsRow } from '@/features/settings/components/settings-row';

export function SignOutRow() {
	return <SettingsRow icon={LogOut} label="Sign out" onPress={() => authClient.signOut()} />;
}
