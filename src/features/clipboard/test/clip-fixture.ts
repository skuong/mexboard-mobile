import type { Clip } from '@/features/clipboard/clip';

/** A received text clip; pass only the fields a test cares about. */
export function makeClip(fields: Partial<Clip> & Pick<Clip, 'id'>): Clip {
	return {
		content: `content of ${fields.id}`,
		kind: 'text',
		direction: 'received',
		fromDeviceId: 'laptop',
		createdAt: 0,
		isPinned: false,
		accountId: null,
		...fields,
	};
}
