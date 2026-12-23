import { describe, expect, it } from 'vitest';
import { groupInboxClips } from '@/features/clipboard/lib/group-inbox-clips';
import { makeClip } from './clip-fixture';

const newest = makeClip({ id: 'newest', content: 'newest note', createdAt: 30 });
const pinned = makeClip({ id: 'pinned', content: 'pinned note', createdAt: 20, isPinned: true });
const older = makeClip({ id: 'older', content: 'older link', createdAt: 10 });
const clips = [newest, pinned, older];

const idsBySection = (searchQuery: string) =>
	groupInboxClips(clips, searchQuery).sections.map((section) => ({
		title: section.title,
		ids: section.data.map((clip) => clip.id),
	}));

describe('groupInboxClips', () => {
	it('lists pinned clips above earlier ones, under the latest card', () => {
		expect(groupInboxClips(clips, '').latestClip?.id).toBe('newest');
		expect(idsBySection('')).toEqual([
			{ title: 'Pinned', ids: ['pinned'] },
			{ title: 'Earlier', ids: ['older'] },
		]);
	});

	it('leaves out sections with no clips', () => {
		const { sections } = groupInboxClips([newest, older], '');
		expect(sections.map((section) => section.title)).toEqual(['Earlier']);
	});

	it('lists search matches under no heading and with no latest card', () => {
		expect(groupInboxClips(clips, 'note').latestClip).toBeNull();
		expect(idsBySection('note')).toEqual([{ title: null, ids: ['newest', 'pinned'] }]);
	});
});
