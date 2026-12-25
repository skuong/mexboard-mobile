import { useState } from 'react';
import { SectionList, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SectionLabel } from '@/components/section-label';
import { useClipStore } from '@/features/clipboard/clip-store';
import { InboxEmptyState } from '@/features/clipboard/components/inbox-empty-state';
import { InboxHeader } from '@/features/clipboard/components/inbox-header';
import { SaveClipboardButton } from '@/features/clipboard/components/save-clipboard-button';
import { SwipeableClipRow } from '@/features/clipboard/components/swipeable-clip-row';
import { groupInboxClips } from '@/features/clipboard/lib/group-inbox-clips';
import { SendClipButton } from '@/features/send/components/send-clip-button';

export default function InboxScreen() {
	const insets = useSafeAreaInsets();
	const clips = useClipStore((state) => state.clips);
	const [searchQuery, setSearchQuery] = useState('');
	const { latestClip, sections } = groupInboxClips(clips, searchQuery);

	return (
		<View className="flex-1 bg-background">
			<SectionList
				sections={sections}
				keyExtractor={(clip) => clip.id}
				renderItem={({ item }) => <SwipeableClipRow clip={item} />}
				renderSectionHeader={({ section }) =>
					section.title ? <SectionLabel>{section.title}</SectionLabel> : null
				}
				stickySectionHeadersEnabled={false}
				ListHeaderComponent={
					<InboxHeader
						searchQuery={searchQuery}
						onSearchQueryChange={setSearchQuery}
						latestClip={latestClip}
					/>
				}
				ListEmptyComponent={
					latestClip ? undefined : <InboxEmptyState isSearching={searchQuery.trim() !== ''} />
				}
				keyboardDismissMode="on-drag"
				keyboardShouldPersistTaps="handled"
				contentContainerStyle={{ paddingTop: insets.top, paddingBottom: 120 }}
				contentContainerClassName="px-5"
			/>
			<View className="absolute bottom-6 right-5 flex-row gap-2.5">
				<SaveClipboardButton />
				<SendClipButton />
			</View>
		</View>
	);
}
