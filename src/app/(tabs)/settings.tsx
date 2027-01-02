import { useIsSignedIn } from '@/features/auth/hooks/use-is-signed-in';
import { AccountSettings } from '@/features/settings/components/account-settings';
import { SignedOutSettings } from '@/features/settings/components/signed-out-settings';

export default function SettingsScreen() {
	return useIsSignedIn() ? <AccountSettings /> : <SignedOutSettings />;
}
