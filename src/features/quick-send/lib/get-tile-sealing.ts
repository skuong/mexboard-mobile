import { encodeBase64Url } from '@/features/sync-encryption/lib/base64url';
import { getClipCipherKey, getKeyId } from '@/features/sync-encryption/lib/sync-key';
import {
	allowsPlainText,
	getUsableSyncKey,
} from '@/features/sync-encryption/sync-encryption-store';
import type { TileSealing } from './quick-send-module';

/**
 * How the tile should send, decided the way prepareOutgoingClip decides for
 * the app. Hands over the derived clip key, never the sync key itself.
 */
export function getTileSealing(): TileSealing {
	if (allowsPlainText()) return { mode: 'plain' };
	const key = getUsableSyncKey();
	if (!key) return { mode: 'not-ready' };
	return { mode: 'sealed', keyId: getKeyId(key), clipKey: encodeBase64Url(getClipCipherKey(key)) };
}
