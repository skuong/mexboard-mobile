import type { FileOffer } from '@/features/file-transfers/lib/file-transfer-protocol';
import type { ServerMessage } from './sync-protocol';

function isFileOffer(value: unknown): value is FileOffer {
	if (typeof value !== 'object' || value === null) return false;
	const offer = value as Record<string, unknown>;
	return (
		typeof offer.id === 'string' &&
		typeof offer.fromDeviceId === 'string' &&
		typeof offer.sealedManifest === 'string' &&
		Array.isArray(offer.files) &&
		offer.files.every(
			(file) =>
				typeof file === 'object' &&
				file !== null &&
				Number.isSafeInteger(file.sealedSize) &&
				Number.isSafeInteger(file.chunkCount),
		) &&
		typeof offer.createdAt === 'number' &&
		typeof offer.expiresAt === 'number'
	);
}

/** The file transfer messages, or null when the message isn't one this app understands. */
export function parseFileMessage(message: Record<string, unknown>): ServerMessage | null {
	if (message.type === 'file-offer' && isFileOffer(message.offer)) {
		return { v: 1, type: 'file-offer', offer: message.offer };
	}
	if (message.type === 'file-withdrawn' && typeof message.transferId === 'string') {
		return { v: 1, type: 'file-withdrawn', transferId: message.transferId };
	}
	if (
		message.type === 'file-delivery' &&
		typeof message.transferId === 'string' &&
		typeof message.deviceId === 'string' &&
		(message.outcome === 'received' || message.outcome === 'declined')
	) {
		return {
			v: 1,
			type: 'file-delivery',
			transferId: message.transferId,
			deviceId: message.deviceId,
			outcome: message.outcome,
		};
	}
	return null;
}
