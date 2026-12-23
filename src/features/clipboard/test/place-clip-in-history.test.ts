import { describe, expect, it } from 'vitest';
import { addClipToTop, insertClipByTime } from '@/features/clipboard/lib/place-clip-in-history';
import { makeClip } from './clip-fixture';

describe('addClipToTop', () => {
	it('puts the new clip first and drops an older clip with the same content', () => {
		const older = makeClip({ id: 'older', content: 'hello', createdAt: 1 });
		const other = makeClip({ id: 'other', createdAt: 2 });
		const newClip = makeClip({ id: 'new', content: 'hello', createdAt: 3 });

		const { clips } = addClipToTop([other, older], newClip);

		expect(clips.map((clip) => clip.id)).toEqual(['new', 'other']);
	});

	it('keeps the pin of the clip it replaces', () => {
		const pinned = makeClip({ id: 'pinned', content: 'hello', isPinned: true });
		const newClip = makeClip({ id: 'new', content: 'hello', createdAt: 5 });

		const { addedClip } = addClipToTop([pinned], newClip);

		expect(addedClip.isPinned).toBe(true);
	});
});

describe('insertClipByTime', () => {
	const newest = makeClip({ id: 'newest', createdAt: 30 });
	const oldest = makeClip({ id: 'oldest', createdAt: 10 });

	it('puts the clip between newer and older clips', () => {
		const restored = makeClip({ id: 'restored', createdAt: 20 });
		const clips = insertClipByTime([newest, oldest], restored);
		expect(clips.map((clip) => clip.id)).toEqual(['newest', 'restored', 'oldest']);
	});

	it('puts the clip last when it is the oldest', () => {
		const restored = makeClip({ id: 'restored', createdAt: 5 });
		const clips = insertClipByTime([newest, oldest], restored);
		expect(clips.map((clip) => clip.id)).toEqual(['newest', 'oldest', 'restored']);
	});
});
