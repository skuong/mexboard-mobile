import { useEffect } from 'react';
import { authClient } from '@/features/auth/lib/auth-client';
import { useClipStore } from '@/features/clipboard/clip-store';
import { useDeviceId } from '@/features/devices/hooks/use-device-id';
import { useActiveSubscription } from '@/features/subscription/hooks/use-active-subscription';
import { handleServerMessage } from '@/features/sync/lib/handle-server-message';
import { SyncConnection } from '@/features/sync/lib/sync-connection';
import { getSyncServerUrl } from '@/features/sync/lib/sync-server-url';
import { useSyncStore } from '@/features/sync/sync-store';
import { prepareSyncEncryption } from '@/features/sync-encryption/lib/prepare-sync-encryption';
import { useIsAppInForeground } from '@/hooks/use-is-app-in-foreground';

/**
 * Keeps a sync connection open while the user is signed in, has a plan and the app is on screen.
 * The OS suspends background apps anyway, so the socket is closed rather than left to die.
 */
export function useSyncConnection() {
	const { data: session } = authClient.useSession();
	const { hasActiveSubscription, isPending: isSubscriptionPending } = useActiveSubscription();
	const isInForeground = useIsAppInForeground();
	const deviceId = useDeviceId();
	const isHistoryLoaded = useClipStore((state) => state.isHistoryLoaded);
	const setStatus = useSyncStore((state) => state.setStatus);
	const setConnection = useSyncStore((state) => state.setConnection);

	const bearerToken = session?.session.token;

	useEffect(() => {
		if (!bearerToken || !deviceId || !isHistoryLoaded || isSubscriptionPending) return;

		if (!hasActiveSubscription) {
			setStatus('needs-plan');
			return;
		}
		if (!isInForeground) return;

		const connection = new SyncConnection({
			url: getSyncServerUrl(deviceId),
			bearerToken,
			onStatusChange: setStatus,
			onMessage: handleServerMessage,
		});
		let isStopped = false;
		// Load or make the sync key first. The socket starts even if this fails,
		// because nothing is sent or shown until encryption's state is known.
		prepareSyncEncryption(bearerToken)
			.catch((error) => console.warn('Could not prepare sync encryption', error))
			.finally(() => {
				if (isStopped) return;
				setConnection(connection);
				connection.start();
			});

		return () => {
			isStopped = true;
			connection.stop();
			setConnection(null);
		};
	}, [
		bearerToken,
		deviceId,
		isHistoryLoaded,
		hasActiveSubscription,
		isSubscriptionPending,
		isInForeground,
		setStatus,
		setConnection,
	]);
}
