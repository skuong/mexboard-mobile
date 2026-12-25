import { View } from 'react-native';
import { Logo } from '@/components/logo';
import { SearchField } from '@/components/search-field';
import type { Clip } from '@/features/clipboard/clip';
import { AccountStatus } from '@/features/clipboard/components/account-status';
import { LatestClipCard } from '@/features/clipboard/components/latest-clip-card';
import { IncomingFilesSection } from '@/features/file-transfers/components/incoming-files-section';
import { PresentingCard } from '@/features/presentation-remote/components/presenting-card';

type InboxHeaderProps = {
	searchQuery: string;
	onSearchQueryChange: (query: string) => void;
	/** Shown as the large card. Null while searching or when there are no clips. */
	latestClip: Clip | null;
};

export function InboxHeader({ searchQuery, onSearchQueryChange, latestClip }: InboxHeaderProps) {
	return (
		<View>
			<View className="flex-row items-center justify-between pb-4.5 pt-2.5">
				<Logo />
				<AccountStatus />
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
		</View>
	);
}
