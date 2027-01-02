import { describe, expect, it } from 'vitest';
import type { OutgoingTransfer } from '../file-transfer-store';
import { describeOutgoingTransfer } from '../lib/describe-outgoing-transfer';

function describeTransfer(change: Partial<OutgoingTransfer>): string {
	const transfer: OutgoingTransfer = {
		id: 't-1',
		files: [],
		totalBytes: 100,
		sentBytes: 0,
		isDirect: false,
		toDeviceIds: ['laptop', 'tablet'],
		target: 'all your devices',
		status: 'sent',
		deliveries: {},
		directProblems: {},
		...change,
	};
	return describeOutgoingTransfer(transfer, true);
}

describe('describeOutgoingTransfer', () => {
	it('says when the files skip the server', () => {
		expect(describeTransfer({ status: 'uploading', isDirect: true })).toMatch(/directly/);
		expect(describeTransfer({ status: 'uploading' })).not.toMatch(/directly/);
	});

	it('counts the devices that have the files', () => {
		expect(describeTransfer({ deliveries: { laptop: 'received' } })).toMatch(/1 of 2/);
	});

	it('says when every device has them', () => {
		const deliveries = { laptop: 'received', tablet: 'received' } as const;
		expect(describeTransfer({ deliveries })).toBe('Every device has the files.');
		expect(describeTransfer({ deliveries, isDirect: true })).toMatch(/^Sent directly/);
	});

	it('says when nobody wanted them', () => {
		const deliveries = { laptop: 'declined', tablet: 'declined' } as const;
		expect(describeTransfer({ deliveries })).toBe('The files were turned down.');
	});
});
