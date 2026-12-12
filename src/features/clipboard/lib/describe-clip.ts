import type { Clip, ClipKind } from '@/features/clipboard/clip';

const KIND_LABELS: Record<ClipKind, string> = {
	text: 'Text',
	link: 'Link',
	color: 'Color',
	code: 'Code',
};

export function getClipKindLabel(clip: Clip): string {
	return KIND_LABELS[clip.kind];
}

/** Where the clip came from, as shown under it. */
export function getClipSourceLabel(clip: Clip): string {
	return clip.direction === 'received' ? 'Desktop' : 'Sent from phone';
}

export function getClipSizeLabel(clip: Clip): string {
	const characterCount = clip.content.length;
	const lineCount = clip.content.split('\n').length;
	const characters = `${characterCount} ${characterCount === 1 ? 'char' : 'chars'}`;
	return lineCount > 1 ? `${characters} · ${lineCount} lines` : characters;
}
