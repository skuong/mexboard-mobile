import type { Clip } from '@/features/clipboard/clip';

/**
 * Puts a new clip at the top, replacing any older clip with the same content.
 * A replaced pinned clip passes its pin on, so copying a pinned clip again keeps it pinned.
 */
export function addClipToTop(clips: Clip[], newClip: Clip): { clips: Clip[]; addedClip: Clip } {
	const sameContentClip = clips.find((existing) => existing.content === newClip.content);
	const addedClip = sameContentClip?.isPinned ? { ...newClip, isPinned: true } : newClip;
	const otherClips = clips.filter((existing) => existing !== sameContentClip);
	return { clips: [addedClip, ...otherClips], addedClip };
}

/** Puts a clip back where its time places it in a newest-first list, as when undoing a delete. */
export function insertClipByTime(clips: Clip[], clip: Clip): Clip[] {
	const withoutSameContent = clips.filter((existing) => existing.content !== clip.content);
	const firstOlderIndex = withoutSameContent.findIndex(
		(existing) => existing.createdAt < clip.createdAt,
	);
	if (firstOlderIndex === -1) return [...withoutSameContent, clip];
	return [
		...withoutSameContent.slice(0, firstOlderIndex),
		clip,
		...withoutSameContent.slice(firstOlderIndex),
	];
}
