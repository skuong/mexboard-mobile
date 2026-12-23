import type { Clip } from '@/features/clipboard/clip';
import { filterClips } from '@/features/clipboard/lib/filter-clips';

export type InboxSection = {
	/** Null for search results, which are listed under no heading. */
	title: 'Pinned' | 'Earlier' | null;
	data: Clip[];
};

export type InboxClips = {
	/** Shown as the large card. Null while searching or when there are no clips. */
	latestClip: Clip | null;
	/** Only sections that have clips. */
	sections: InboxSection[];
};

/**
 * While searching, every match is a plain row. Otherwise the newest clip gets the large card,
 * and the rest are split into pinned and earlier clips, each newest first.
 */
export function groupInboxClips(clips: Clip[], searchQuery: string): InboxClips {
	const visibleClips = filterClips(clips, searchQuery);
	const isSearching = searchQuery.trim() !== '';
	if (isSearching) {
		return { latestClip: null, sections: nonEmpty([{ title: null, data: visibleClips }]) };
	}

	const [latestClip = null, ...olderClips] = visibleClips;
	return {
		latestClip,
		sections: nonEmpty([
			{ title: 'Pinned', data: olderClips.filter((clip) => clip.isPinned) },
			{ title: 'Earlier', data: olderClips.filter((clip) => !clip.isPinned) },
		]),
	};
}

function nonEmpty(sections: InboxSection[]): InboxSection[] {
	return sections.filter((section) => section.data.length > 0);
}
