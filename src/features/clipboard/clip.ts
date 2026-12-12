export type ClipKind = 'text' | 'link' | 'color' | 'code';

/** Whether the clip came from another device or was sent from this phone. */
export type ClipDirection = 'received' | 'sent';

export type Clip = {
	id: string;
	content: string;
	kind: ClipKind;
	direction: ClipDirection;
	/** Milliseconds since the epoch. */
	createdAt: number;
};

export function createClipId(): string {
	const randomPart = Math.random().toString(36).slice(2, 10);
	return `${Date.now()}-${randomPart}`;
}
