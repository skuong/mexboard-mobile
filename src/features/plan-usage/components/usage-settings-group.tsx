import { useQuery } from '@tanstack/react-query';
import { useIsFocused } from 'expo-router';
import { ClipboardList, FileClock, FileUp } from 'lucide-react-native';
import { formatFileSize } from '@/features/file-transfers/lib/format-file-size';
import { SettingsGroup } from '@/features/settings/components/settings-group';
import { useSessionToken } from '@/features/sync-encryption/hooks/use-session-token';
import { syncAllowanceQuery } from '../sync-allowance-query';
import { UsageRow } from './usage-row';

const formatCount = (count: number) => count.toLocaleString('en-US');

export function UsageSettingsGroup() {
	const sessionToken = useSessionToken();
	const isScreenShown = useIsFocused();
	const { data: allowance } = useQuery({
		...syncAllowanceQuery(sessionToken ?? ''),
		enabled: !!sessionToken,
		staleTime: 0,
		subscribed: isScreenShown,
	});
	if (!allowance) return null;
	const { limits, used } = allowance;

	return (
		<SettingsGroup title="Usage">
			<UsageRow
				icon={ClipboardList}
				label="Clips synced today"
				description="Starts again at midnight UTC"
				used={used.clipsToday}
				limit={limits.clipsPerDay}
				format={formatCount}
			/>
			<UsageRow
				icon={FileUp}
				label="Files sent this month"
				description={`Each up to ${formatFileSize(limits.largestFileBytes)} on your plan`}
				used={used.fileBytesThisMonth}
				limit={limits.fileBytesPerMonth}
				format={formatFileSize}
			/>
			<UsageRow
				icon={FileClock}
				label="Files waiting"
				description="Frees up once your devices have them"
				used={used.waitingFileBytes}
				limit={limits.waitingFileBytes}
				format={formatFileSize}
			/>
		</SettingsGroup>
	);
}
