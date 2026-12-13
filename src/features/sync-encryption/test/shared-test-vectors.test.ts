import { describe, expect, it } from 'vitest';
import { createKeyRequestSecret, openSealedKey, sealKeyFor } from '../lib/key-transfer';
import { getPairingCode } from '../lib/pairing-code';
import { openClip, sealClip } from '../lib/sealed-clip';
import { getKeyId, syncKeyFromBase64Url } from '../lib/sync-key';
import vectors from './sync-encryption-test-vectors.json';

/**
 * The same fixed inputs and outputs the desktop app tests against, so both
 * apps seal and open exactly the same way. Copied from the desktop repo's
 * src-tauri/src/sync_encryption/test-vectors.json.
 */
const fromHex = (hex: string) =>
	new Uint8Array(hex.match(/../g)?.map((byte) => Number.parseInt(byte, 16)) ?? []);

describe('shared test vectors', () => {
	const key = syncKeyFromBase64Url(vectors.syncKey);

	it('derives the same key id and sealed clip as the desktop app', () => {
		expect(getKeyId(key)).toBe(vectors.keyId);
		expect(sealClip(key, vectors.clipText, fromHex(vectors.clipNonceHex))).toBe(vectors.sealedClip);
		expect(openClip(key, vectors.sealedClip)).toBe(vectors.clipText);
	});

	it('exchanges the key the same way as the desktop app', () => {
		const secret = createKeyRequestSecret(fromHex(vectors.requestSeedHex));
		expect(secret.publicKey).toBe(vectors.publicKey);
		expect(getPairingCode(secret.publicKey)).toBe(vectors.pairingCode);

		const sealedKey = sealKeyFor(
			secret.publicKey,
			key,
			fromHex(vectors.encapsulationRandomnessHex),
			fromHex(vectors.transferNonceHex),
		);
		expect(sealedKey).toBe(vectors.sealedKey);
		expect(openSealedKey(secret, vectors.sealedKey)).toEqual(key);
	});
});
