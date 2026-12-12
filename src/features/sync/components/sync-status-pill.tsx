import clsx from 'clsx';
import { Text, View } from 'react-native';
import type { SyncStatus } from '@/features/sync/lib/sync-connection';
import { useSyncStore } from '@/features/sync/sync-store';

const STATUS_LABELS: Record<SyncStatus, string> = {
	live: 'Live',
	connecting: 'Connecting',
	offline: 'Offline',
	'needs-plan': 'Sync off',
};

/** Connection state without color: a filled dot when live, a hollow one otherwise. */
export function SyncStatusPill() {
	const status = useSyncStore((state) => state.status);
	const isLive = status === 'live';

	return (
		<View
			accessibilityLabel={`Sync: ${STATUS_LABELS[status]}`}
			className="h-7.5 flex-row items-center gap-1.5 rounded-full border border-border-strong px-3"
		>
			<View
				className={clsx(
					'size-[7px] rounded-full',
					isLive ? 'bg-foreground' : 'border-[1.5px] border-muted',
					status === 'connecting' && 'opacity-60',
				)}
			/>
			<Text className="text-[13px] font-medium text-foreground">{STATUS_LABELS[status]}</Text>
		</View>
	);
}
