import type { OutgoingStatus, OutgoingTransfer } from '../file-transfer-store';

export function isUnderWay(status: OutgoingStatus | undefined): boolean {
	return status === 'uploading' || status === 'waiting';
}

/**
 * The transfer to show when the Send sheet opens: the last one that is still
 * under way, or that failed without the user having seen why.
 */
export function findTransferToShow(
	outgoing: Record<string, OutgoingTransfer>,
): OutgoingTransfer | undefined {
	const transfers = Object.values(outgoing);
	return (
		transfers.findLast(({ status }) => isUnderWay(status)) ??
		transfers.findLast(({ status }) => status === 'failed')
	);
}
