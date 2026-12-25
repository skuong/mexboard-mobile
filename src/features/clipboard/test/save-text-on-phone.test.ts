import { beforeEach, describe, expect, it } from 'vitest';
import { useClipStore } from '@/features/clipboard/clip-store';
import { saveTextOnPhone } from '@/features/clipboard/lib/save-text-on-phone';
import { useToastStore } from '@/features/toast/toast-store';
import { makeClip } from './clip-fixture';

const shownToast = () => useToastStore.getState().toast?.title;

describe('saving text on the phone', () => {
	beforeEach(() => useClipStore.setState({ clips: [] }));

	it('keeps it as a clip that was only saved', async () => {
		await saveTextOnPhone('wifi password');
		expect(useClipStore.getState().clips).toMatchObject([
			{ content: 'wifi password', direction: 'saved' },
		]);
		expect(shownToast()).toBe('Saved on this phone');
	});

	it('leaves a clip that is already there as it is', async () => {
		const received = makeClip({ id: 'received', content: 'from my laptop' });
		useClipStore.setState({ clips: [received] });
		await saveTextOnPhone('from my laptop');
		expect(useClipStore.getState().clips).toEqual([received]);
		expect(shownToast()).toBe('Already in your Inbox');
	});

	it('says so when there is no text to save', async () => {
		await saveTextOnPhone(' \n');
		expect(useClipStore.getState().clips).toEqual([]);
		expect(shownToast()).toBe('Nothing to save');
	});
});
