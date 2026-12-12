import { useEffect } from 'react';
import { authClient } from '@/features/auth/lib/auth-client';
import { useActiveSubscription } from '@/features/subscription/hooks/use-active-subscription';
import { handleIncomingClipText } from '@/features/sync/lib/handle-incoming-clip-text';
import { SyncConnection } from '@/features/sync/lib/sync-connection';
import { getSyncServerUrl } from '@/features/sync/lib/sync-server-url';
import { useSyncStore } from '@/features/sync/sync-store';
import { useIsAppInForeground } from '@/hooks/use-is-app-in-foreground';

/**
 * Keeps a sync connection open while the user is signed in, has a plan and the app is on screen.
 * The OS suspends background apps anyway, so the socket is closed rather than left to die.
 */
export function useSyncConnection() {
	const { data: session } = authClient.useSession();
	const { hasActiveSubscription, isPending: isSubscriptionPending } = useActiveSubscription();
	const isInForeground = useIsAppInForeground();
	const setStatus = useSyncStore((state) => state.setStatus);
	const setConnection = useSyncStore((state) => state.setConnection);

	const userId = session?.user.id;
	const bearerToken = session?.session.token;

	useEffect(() => {
		if (!userId || !bearerToken || isSubscriptionPending) return;

		if (!hasActiveSubscription) {
			setStatus('needs-plan');
			return;
		}
		if (!isInForeground) return;

		const connection = new SyncConnection({
			url: getSyncServerUrl(userId),
			bearerToken,
			onStatusChange: setStatus,
			onClipText: handleIncomingClipText,
		});
		setConnection(connection);
		connection.start();

		return () => {
			connection.stop();
			setConnection(null);
		};
	}, [
		userId,
		bearerToken,
		hasActiveSubscription,
		isSubscriptionPending,
		isInForeground,
		setStatus,
		setConnection,
	]);
}
