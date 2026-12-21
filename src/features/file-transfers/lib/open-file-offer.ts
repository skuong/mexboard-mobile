import { getUsableSyncKey } from '@/features/sync-encryption/sync-encryption-store';
import type { IncomingTransfer } from '../file-transfer-store';
import { openManifest } from './file-manifest';
import { countChunks, largestSealedSizeOf, sealedSizeOf } from './file-transfer-limits';
import type {
	FileManifest,
	FileOffer,
	ManifestFile,
	SealedFileSize,
} from './file-transfer-protocol';

/** A file sent as it is has an exact sealed size; a compressed one is smaller. */
function fitsSealedSize(file: ManifestFile, sealed: SealedFileSize): boolean {
	const hasSize = file.encoding
		? sealed.sealedSize <= largestSealedSizeOf(file.size, file.encoding)
		: sealed.sealedSize === sealedSizeOf(file.size);
	return countChunks(file.size) === sealed.chunkCount && hasSize;
}

/** The server's chunk counts and sizes must fit the sealed manifest, or the chunks can't be trusted. */
function matchesOffer(manifest: FileManifest, offer: FileOffer): boolean {
	return (
		manifest.files.length === offer.files.length &&
		manifest.files.every((file, index) => fitsSealedSize(file, offer.files[index]))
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
