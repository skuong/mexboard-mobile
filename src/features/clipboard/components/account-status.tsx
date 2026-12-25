import { Button } from '@/components/button';
import { useIsSignedIn } from '@/features/auth/hooks/use-is-signed-in';
import { openSignIn } from '@/features/auth/lib/open-sign-in';
import { SyncStatusPill } from '@/features/sync/components/sync-status-pill';

/** At the top of the Inbox: how sync is doing, or a way to sign in. */
export function AccountStatus() {
	const isSignedIn = useIsSignedIn();
	if (isSignedIn) return <SyncStatusPill />;

	return <Button label="Sign in" size="sm" variant="secondary" onPress={() => openSignIn()} />;
}
