import { apiFetch } from '@/lib/api-fetch';
import { openText, sealText } from './sealed-text';
import { getKeyId, type SyncKey } from './sync-key';

const SHARING_KEY_PATH = '/api/sharing-key';
/** The desktop app's sharing_key.rs seals the private half under the same purpose. */
const SEALED_PURPOSE = 'sharing-key';

type StoredSharingKey = {
	publicKey: string;
	sealedPrivateKey: string;
	keyId: string;
	/** The id of the sync key that sealed the private half. */
	syncKeyId: string;
};

/**
 * Seals the account's sharing key with its new sync key, so slides shared by and with the account
 * still open on its computers. Does nothing when the old sync key isn't the one it was sealed with.
 */
export async function resealSharingKey(
	sessionToken: string,
	{ oldKey, newKey }: { oldKey: SyncKey; newKey: SyncKey },
): Promise<void> {
	const { sharingKey } = await apiFetch<{ sharingKey: StoredSharingKey | null }>(
		SHARING_KEY_PATH,
		sessionToken,
	);
	if (sharingKey?.syncKeyId !== getKeyId(oldKey)) return;

	const privateKey = openText(oldKey, SEALED_PURPOSE, sharingKey.sealedPrivateKey);
	const resealed: StoredSharingKey = {
		publicKey: sharingKey.publicKey,
		keyId: sharingKey.keyId,
		sealedPrivateKey: sealText(newKey, SEALED_PURPOSE, privateKey),
		syncKeyId: getKeyId(newKey),
	};
	await apiFetch(SHARING_KEY_PATH, sessionToken, { method: 'PUT', body: JSON.stringify(resealed) });
}
