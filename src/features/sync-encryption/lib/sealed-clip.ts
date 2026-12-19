import { openText, sealText } from './sealed-text';
import { SyncEncryptionError } from './sync-encryption-error';
import type { SyncKey } from './sync-key';

/** The longest clip text that can be sealed, in UTF-8 bytes. */
export const MAX_CLIP_BYTES = 640 * 1024;
const PURPOSE = 'clip';
const encoder = new TextEncoder();

/**
 * Seals clip text as `v1.<key id>.<nonce + ciphertext + tag>`. Pass a nonce
 * only in tests: a nonce must never be reused.
 */
export function sealClip(key: SyncKey, text: string, nonce?: Uint8Array): string {
	if (encoder.encode(text).length > MAX_CLIP_BYTES) throw new SyncEncryptionError('clip-too-long');
	return sealText(key, PURPOSE, text, nonce);
}

/** Opens a sealed clip. Throws if it names another key, or was changed. */
export function openClip(key: SyncKey, sealed: string): string {
	return openText(key, PURPOSE, sealed);
}
