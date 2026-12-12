import { AppTabs } from '@/components/app-tabs';
import { authClient } from '@/features/auth/lib/auth-client';
import { useLoadClipHistory } from '@/features/clipboard/hooks/use-load-clip-history';
import { useDeviceRegistration } from '@/features/devices/hooks/use-device-registration';
import { useClipNotificationResponses } from '@/features/notifications/hooks/use-clip-notification-responses';
import { useSyncConnection } from '@/features/sync/hooks/use-sync-connection';

/** Starts the signed-in background work: history, sync, device registration, notifications. */
function SignedInServices({ sessionToken }: { sessionToken: string }) {
	useDeviceRegistration(sessionToken);
	useClipNotificationResponses(sessionToken);
	return null;
}

/** Signed-in area. Only rendered with a session (see the root layout's guard). */
export default function SignedInTabsLayout() {
	const { data: session } = authClient.useSession();
	useLoadClipHistory();
	useSyncConnection();

	return (
		<>
			{session && <SignedInServices sessionToken={session.session.token} />}
			<AppTabs />
		</>
	);
}
