import { useState } from 'react';
import { FlatList, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useClipStore } from '@/features/clipboard/clip-store';
import { ClipRow } from '@/features/clipboard/components/clip-row';
import { InboxEmptyState } from '@/features/clipboard/components/inbox-empty-state';
import { InboxHeader } from '@/features/clipboard/components/inbox-header';
import { filterClips } from '@/features/clipboard/lib/filter-clips';
import { SendClipButton } from '@/features/send/components/send-clip-button';

export default function InboxScreen() {
	const insets = useSafeAreaInsets();
	const clips = useClipStore((state) => state.clips);
	const [searchQuery, setSearchQuery] = useState('');

	const isSearching = searchQuery.trim() !== '';
	const visibleClips = filterClips(clips, searchQuery);
	// While searching, every match is a plain row; otherwise the newest gets the large card.
	const latestClip = isSearching ? null : (visibleClips[0] ?? null);
	const listedClips = isSearching ? visibleClips : visibleClips.slice(1);

	return (
		<View className="flex-1 bg-background">
			<FlatList
				data={listedClips}
				keyExtractor={(clip) => clip.id}
				renderItem={({ item }) => <ClipRow clip={item} />}
				ListHeaderComponent={
					<InboxHeader
						searchQuery={searchQuery}
						onSearchQueryChange={setSearchQuery}
						latestClip={latestClip}
						hasEarlierClips={listedClips.length > 0}
					/>
				}
				ListEmptyComponent={latestClip ? undefined : <InboxEmptyState isSearching={isSearching} />}
				keyboardDismissMode="on-drag"
				keyboardShouldPersistTaps="handled"
				contentContainerStyle={{ paddingTop: insets.top, paddingBottom: 120 }}
				contentContainerClassName="px-5"
			/>
			<SendClipButton />
		</View>
	);
}
