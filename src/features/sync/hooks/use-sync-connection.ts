import { useEffect } from 'react';
import { authClient } from '@/features/auth/lib/auth-client';
import { useClipStore } from '@/features/clipboard/clip-store';
import { getNewestReceivedClipTime } from '@/features/clipboard/lib/get-newest-received-clip-time';
import { useDeviceId } from '@/features/devices/hooks/use-device-id';
import { useActiveSubscription } from '@/features/subscription/hooks/use-active-subscription';
import { handleServerMessage } from '@/features/sync/lib/handle-server-message';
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
			getCatchUpSince: () => getNewestReceivedClipTime(useClipStore.getState().clips),
			onStatusChange: setStatus,
			onMessage: handleServerMessage,
		});
		setConnection(connection);
		connection.start();

		return () => {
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
