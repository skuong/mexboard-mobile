import { getUsableSyncKey } from '@/features/sync-encryption/sync-encryption-store';
import type { IncomingTransfer } from '../file-transfer-store';
import { openManifest } from './file-manifest';
import { countChunks, sealedSizeOf } from './file-transfer-limits';
import type { FileManifest, FileOffer } from './file-transfer-protocol';

/** The server's chunk counts must match the sealed manifest, or the chunks can't be trusted. */
function matchesOffer(manifest: FileManifest, offer: FileOffer): boolean {
	return (
		manifest.files.length === offer.files.length &&
		manifest.files.every(
			(file, index) =>
				countChunks(file.size) === offer.files[index].chunkCount &&
				sealedSizeOf(file.size) === offer.files[index].sealedSize,
		)
	);
}

/** Opens an offer's manifest with the sync key. Returns null when this phone can't read it. */
export function openFileOffer(offer: FileOffer): IncomingTransfer | null {
	const syncKey = getUsableSyncKey();
	if (!syncKey) return null;
	try {
		const manifest = openManifest(syncKey, offer.sealedManifest);
		if (!matchesOffer(manifest, offer)) return null;
		return {
			id: offer.id,
			fromDeviceId: offer.fromDeviceId,
			files: manifest.files,
			totalBytes: manifest.files.reduce((total, file) => total + file.size, 0),
			receivedBytes: 0,
			sentAt: offer.createdAt,
			expiresAt: offer.expiresAt,
			status: 'offered',
			savedUris: [],
			receivedAt: null,
		};
	} catch (error) {
		console.warn('A file offer could not be opened', error);
		return null;
	}
}
