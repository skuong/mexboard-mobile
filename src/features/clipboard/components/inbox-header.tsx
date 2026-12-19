import { View } from 'react-native';
import { Logo } from '@/components/logo';
import { SearchField } from '@/components/search-field';
import { SectionLabel } from '@/components/section-label';
import type { Clip } from '@/features/clipboard/clip';
import { LatestClipCard } from '@/features/clipboard/components/latest-clip-card';
import { IncomingFilesSection } from '@/features/file-transfers/components/incoming-files-section';
import { PresentingCard } from '@/features/presentation-remote/components/presenting-card';
import { SyncStatusPill } from '@/features/sync/components/sync-status-pill';

type InboxHeaderProps = {
	searchQuery: string;
	onSearchQueryChange: (query: string) => void;
	/** Shown as the large card. Null while searching or when there are no clips. */
	latestClip: Clip | null;
	hasEarlierClips: boolean;
};

export function InboxHeader({
	searchQuery,
	onSearchQueryChange,
	latestClip,
	hasEarlierClips,
}: InboxHeaderProps) {
	return (
		<View>
			<View className="flex-row items-center justify-between pb-4.5 pt-2.5">
				<Logo />
				<SyncStatusPill />
			</View>

			<SearchField
				value={searchQuery}
				onChangeText={onSearchQueryChange}
				placeholder="Search clipboard"
			/>

			<View className="h-4" />
			{searchQuery.trim() === '' && <PresentingCard />}
			{searchQuery.trim() === '' && <IncomingFilesSection />}
			{latestClip && <LatestClipCard clip={latestClip} />}
			{latestClip && hasEarlierClips && <SectionLabel>Earlier</SectionLabel>}
		</View>
	);
}
