import { AppTabs } from '@/components/app-tabs';
import { useLoadClipHistory } from '@/features/clipboard/hooks/use-load-clip-history';
import { useSyncConnection } from '@/features/sync/hooks/use-sync-connection';

/** Signed-in area. Loads saved clips and keeps the sync connection open while mounted. */
export default function SignedInTabsLayout() {
	useLoadClipHistory();
	useSyncConnection();

	return <AppTabs />;
}
