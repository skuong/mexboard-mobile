import type { FileEncoding } from './chunk-compression';

/**
 * Types for sending files between the user's devices. Mirrors
 * apps/hono/features/file-transfers/lib/file-transfer-protocol.ts in skuong/mexboard.com,
 * which describes the steps.
 */

/** What the server knows about one file of a transfer. */
export type SealedFileSize = {
	/**
	 * The total size of the file's sealed chunks, in bytes. For a compressed
	 * file it is known only once the upload is done; until then the sender
	 * gives the most it can be.
	 */
	sealedSize: number;
	chunkCount: number;
};

/** A ready transfer, as the devices it was sent to see it. */
export type FileOffer = {
	id: string;
	fromDeviceId: string;
	/** Names, sizes, types and file keys, sealed with the sync key. */
	sealedManifest: string;
	files: SealedFileSize[];
	/** Milliseconds since the epoch. */
	createdAt: number;
	/** When the server deletes the files. */
	expiresAt: number;
};

export type FileOfferOutcome = 'received' | 'declined';

/** One file, as the sealed manifest describes it. */
export type ManifestFile = {
	name: string;
	/** In bytes, before sealing. */
	size: number;
	mimeType: string;
	/** The file's own 32-byte key, in base64url. */
	key: string;
	/**
	 * Left out for a file sent as it is. Apps that can't open compressed files
	 * are never sent one, so they never see this.
	 */
	encoding?: FileEncoding;
};

export type FileManifest = { v: 1; files: ManifestFile[] };
