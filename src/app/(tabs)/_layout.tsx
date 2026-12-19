import { AppTabs } from '@/components/app-tabs';
import { authClient } from '@/features/auth/lib/auth-client';
import { useLoadClipHistory } from '@/features/clipboard/hooks/use-load-clip-history';
import { useDeviceRegistration } from '@/features/devices/hooks/use-device-registration';
import { useFileTransfers } from '@/features/file-transfers/hooks/use-file-transfers';
import { useSharedContent } from '@/features/file-transfers/hooks/use-shared-content';
import { useClipNotificationResponses } from '@/features/notifications/hooks/use-clip-notification-responses';
import { usePresentationRemoteService } from '@/features/presentation-remote/hooks/use-presentation-remote-service';
import { useSyncConnection } from '@/features/sync/hooks/use-sync-connection';
import { useOpenNewKeyRequests } from '@/features/sync-encryption/hooks/use-open-new-key-requests';

/** Background work that needs the session token: registration, notification taps, file transfers. */
function SignedInServices({ sessionToken }: { sessionToken: string }) {
	useDeviceRegistration(sessionToken);
	useClipNotificationResponses(sessionToken);
	useFileTransfers(sessionToken);
	return null;
}

/**
 * Signed-in area: loads the clip history and keeps the sync connection open.
 * Only rendered with a session (see the root layout's guard).
 */
export default function SignedInTabsLayout() {
	const { data: session } = authClient.useSession();
	useLoadClipHistory();
	useSyncConnection();
	useOpenNewKeyRequests();
	useSharedContent();
	usePresentationRemoteService();

	return (
		<>
			{session && <SignedInServices sessionToken={session.session.token} />}
			<AppTabs />
		</>
	);
}
