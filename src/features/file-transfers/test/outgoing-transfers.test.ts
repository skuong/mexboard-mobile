import { describe, expect, it } from 'vitest';
import type { OutgoingStatus, OutgoingTransfer } from '../file-transfer-store';
import { findTransferToShow } from '../lib/outgoing-transfers';

function transfersWith(statuses: Record<string, OutgoingStatus>) {
	return Object.fromEntries(
		Object.entries(statuses).map(([id, status]) => [id, { id, status } as OutgoingTransfer]),
	);
}

describe('findTransferToShow', () => {
	it('shows the upload that started last', () => {
		const outgoing = transfersWith({ first: 'uploading', second: 'waiting', third: 'sent' });
		expect(findTransferToShow(outgoing)?.id).toBe('second');
	});

	it('shows a failed one when nothing is under way', () => {
		expect(findTransferToShow(transfersWith({ first: 'failed', second: 'sent' }))?.id).toBe(
			'first',
		);
	});

	it('shows nothing once everything was sent or cancelled', () => {
		expect(
			findTransferToShow(transfersWith({ first: 'sent', second: 'cancelled' })),
		).toBeUndefined();
	});
});
