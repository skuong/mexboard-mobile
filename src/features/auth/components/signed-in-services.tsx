import { useEffect } from 'react';
import { forgetAccount } from '@/features/auth/lib/forget-account';
import { useDeviceRegistration } from '@/features/devices/hooks/use-device-registration';
import { useFileTransfers } from '@/features/file-transfers/hooks/use-file-transfers';
import { useClipNotificationResponses } from '@/features/notifications/hooks/use-clip-notification-responses';
import { usePresentationRemoteService } from '@/features/presentation-remote/hooks/use-presentation-remote-service';
import { useSyncConnection } from '@/features/sync/hooks/use-sync-connection';
import { useOpenNewKeyRequests } from '@/features/sync-encryption/hooks/use-open-new-key-requests';

type SignedInServicesProps = { sessionToken: string; accountId: string };

/**
 * Background work for the signed-in account: sync, device registration, notification taps,
 * file transfers and the presentation remote. Give it the account's id as its key, so each
 * account starts fresh.
 */
export function SignedInServices({ sessionToken, accountId }: SignedInServicesProps) {
	useSyncConnection();
	useDeviceRegistration(sessionToken);
	useClipNotificationResponses(sessionToken);
	useFileTransfers(sessionToken, accountId);
	useOpenNewKeyRequests();
	usePresentationRemoteService();
	useEffect(() => forgetAccount, []);

	return null;
}
