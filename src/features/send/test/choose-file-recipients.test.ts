import { describe, expect, it } from 'vitest';
import { chooseFileRecipients } from '../lib/choose-file-recipients';

const desktop = { id: 'desktop', canReceiveFiles: true };
const laptop = { id: 'laptop', canReceiveFiles: true };
const oldPhone = { id: 'old-phone', canReceiveFiles: false };
const otherDevices = [desktop, laptop, oldPhone];

describe('chooseFileRecipients', () => {
	it('sends to every device that can open files when none are chosen', () => {
		expect(chooseFileRecipients([], otherDevices)).toEqual([desktop, laptop]);
	});

	it('sends only to the chosen devices', () => {
		expect(chooseFileRecipients([laptop], otherDevices)).toEqual([laptop]);
	});

	it('leaves out a chosen device that is too old for files', () => {
		expect(chooseFileRecipients([oldPhone, desktop], otherDevices)).toEqual([desktop]);
		expect(chooseFileRecipients([oldPhone], otherDevices)).toEqual([]);
	});
});
