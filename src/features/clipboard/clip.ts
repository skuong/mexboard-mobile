export type ClipKind = 'text' | 'link' | 'color' | 'code';

/** Whether the clip came from another device or was sent from this phone. */
export type ClipDirection = 'received' | 'sent';

export type Clip = {
	id: string;
	content: string;
	kind: ClipKind;
	direction: ClipDirection;
	/**
	 * The device that sent a received clip, as the server reported it. Null for clips sent
	 * from this phone, and for clips saved before the app recorded senders.
	 */
	fromDeviceId: string | null;
	/** Milliseconds since the epoch. */
	createdAt: number;
	/** Pinned clips are listed above the others and kept when old clips are deleted. */
	isPinned: boolean;
};
