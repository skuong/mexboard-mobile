import { encodeChunk, type FileEncoding } from './chunk-compression';

/**
 * Which files are worth compressing before they are sent. Must match the
 * computer app's compression_policy.rs.
 */

/** Below this, compressing saves too little to notice. */
export const MIN_COMPRESSED_FILE_SIZE = 64 * 1024;

/**
 * If a file's first chunk shrinks by less than this, the rest is sent as it
 * is: the file is most likely compressed already.
 */
const MIN_FIRST_CHUNK_SAVING = 0.05;

/** Photos, video, audio, archives and office files are compressed already. */
const ALREADY_COMPRESSED_EXTENSIONS = new Set([
	'jpg',
	'jpeg',
	'png',
	'gif',
	'webp',
	'heic',
	'heif',
	'avif',
	'mp4',
	'mov',
	'm4v',
	'webm',
	'mkv',
	'avi',
	'mp3',
	'm4a',
	'aac',
	'ogg',
	'opus',
	'flac',
	'zip',
	'gz',
	'tgz',
	'bz2',
	'xz',
	'7z',
	'rar',
	'zst',
	'br',
	'docx',
	'xlsx',
	'pptx',
	'odt',
	'ods',
	'odp',
	'epub',
	'apk',
	'jar',
	'dmg',
]);

function extensionOf(name: string): string | null {
	const dot = name.lastIndexOf('.');
	return dot > 0 ? name.slice(dot + 1).toLowerCase() : null;
}

/** How a file should be encoded when every device it goes to can open compressed files. */
export function chooseEncoding(name: string, size: number): FileEncoding | undefined {
	const extension = extensionOf(name);
	const isAlreadyCompressed = extension !== null && ALREADY_COMPRESSED_EXTENSIONS.has(extension);
	return size >= MIN_COMPRESSED_FILE_SIZE && !isAlreadyCompressed ? 'zstd' : undefined;
}

/** Encodes one file's chunks in order. The first chunk decides whether the rest are worth trying. */
export class ChunkEncoder {
	private keepsCompressing = true;
	private hasEncodedAChunk = false;

	constructor(private readonly encoding: FileEncoding | undefined) {}

	async encode(plaintext: Uint8Array): Promise<Uint8Array> {
		if (!this.encoding) return plaintext;
		const encoded = await encodeChunk(plaintext, this.keepsCompressing);
		if (!this.hasEncodedAChunk) {
			this.hasEncodedAChunk = true;
			const saving = 1 - encoded.length / Math.max(1, plaintext.length);
			this.keepsCompressing = saving >= MIN_FIRST_CHUNK_SAVING;
		}
		return encoded;
	}
}
