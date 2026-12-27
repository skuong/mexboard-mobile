import type { Clip } from '@/features/clipboard/clip';

export function filterClips(clips: Clip[], query: string): Clip[] {
	const normalizedQuery = query.trim().toLowerCase();
	if (normalizedQuery === '') return clips;
	return clips.filter((clip) => clip.content.toLowerCase().includes(normalizedQuery));
}
