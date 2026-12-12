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

export function getClipSizeLabel(clip: Clip): string {
	const characterCount = clip.content.length;
	const lineCount = clip.content.split('\n').length;
	const characters = `${characterCount} ${characterCount === 1 ? 'char' : 'chars'}`;
	return lineCount > 1 ? `${characters} · ${lineCount} lines` : characters;
}
