import { describe, expect, it } from 'vitest';
import type { OutgoingTransfer } from '../file-transfer-store';
import { listServerRouteReasons } from '../lib/list-server-route-reasons';

const transfer: OutgoingTransfer = {
	id: 't-1',
	files: [],
	totalBytes: 100,
	sentBytes: 0,
	isDirect: false,
	toDeviceIds: ['laptop'],
	target: 'your laptop',
	status: 'uploading',
	deliveries: {},
	directProblems: { laptop: 'no-answer' },
};
const laptopReason = { computerId: 'laptop', problem: 'no-answer' };

describe('listServerRouteReasons', () => {
	it.each(['uploading', 'waiting', 'sent'] as const)('lists the reasons while %s', (status) => {
		expect(listServerRouteReasons({ ...transfer, status })).toEqual([laptopReason]);
	});

	it('lists none while the files go to another computer directly', () => {
		expect(listServerRouteReasons({ ...transfer, isDirect: true })).toEqual([]);
	});

	it.each(['failed', 'cancelled'] as const)('lists none once %s', (status) => {
		expect(listServerRouteReasons({ ...transfer, status })).toEqual([]);
	});
});
