import type { OutgoingTransfer } from '../file-transfer-store';

function describeDeliveries({ toDeviceIds, deliveries, isDirect }: OutgoingTransfer): string {
	const outcomes = Object.values(deliveries);
	const deviceCount = toDeviceIds.length;
	const receivedCount = outcomes.filter((outcome) => outcome === 'received').length;
	if (receivedCount === deviceCount) {
		return isDirect ? 'Sent directly. Every device has the files.' : 'Every device has the files.';
	}
	if (outcomes.length === deviceCount && receivedCount === 0) return 'The files were turned down.';
	return `Sent. ${receivedCount} of ${deviceCount} devices have downloaded them.`;
}

export function describeOutgoingTransfer(transfer: OutgoingTransfer, canLeaveApp: boolean): string {
	switch (transfer.status) {
		case 'uploading':
			if (transfer.isDirect) {
				return 'Sending directly on your network. You can leave Mexboard now.';
			}
			return canLeaveApp
				? 'You can leave Mexboard now. Sending carries on.'
				: 'Keep Mexboard open until it finishes.';
		case 'waiting':
			return 'Waiting for a connection. It carries on by itself.';
		case 'sent':
			return describeDeliveries(transfer);
		case 'cancelled':
			return 'Cancelled. Devices that already downloaded the files keep them.';
		case 'failed':
			return transfer.failureMessage ?? "The files weren't sent. Try again.";
	}
}
