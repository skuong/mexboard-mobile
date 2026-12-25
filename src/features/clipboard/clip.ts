export type ClipKind = 'text' | 'link' | 'color' | 'code';

/** Whether the clip came from another device, was sent from this phone, or was only saved on it. */
export type ClipDirection = 'received' | 'sent' | 'saved';

export type Clip = {
	id: string;
	content: string;
	kind: ClipKind;
	direction: ClipDirection;
	/**
	 * The device that sent a received clip, as the server reported it. Null for clips sent from
	 * or saved on this phone, and for clips from before the app recorded senders.
	 */
	fromDeviceId: string | null;
	/** Milliseconds since the epoch. */
	createdAt: number;
	/** Pinned clips are listed above the others and kept when old clips are deleted. */
	isPinned: boolean;
	/** The account that was signed in when the clip was added. Null for a clip added signed out. */
	accountId: string | null;
};
