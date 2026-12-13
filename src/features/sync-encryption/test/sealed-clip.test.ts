import { describe, expect, it } from 'vitest';
import { openClip, sealClip } from '../lib/sealed-clip';
import { SyncEncryptionError } from '../lib/sync-encryption-error';
import { generateSyncKey } from '../lib/sync-key';

function failureOf(action: () => unknown) {
	try {
		action();
	} catch (error) {
		if (error instanceof SyncEncryptionError) return error.failure;
	}
	return null;
}

describe('sealed clips', () => {
	const key = generateSyncKey();

	it('opens what it sealed, with a new nonce each time', () => {
		const first = sealClip(key, 'café ☕');
		expect(openClip(key, first)).toBe('café ☕');
		expect(sealClip(key, 'café ☕')).not.toBe(first);
	});

	it('refuses a clip sealed with another key', () => {
		const sealed = sealClip(generateSyncKey(), 'secret');
		expect(failureOf(() => openClip(key, sealed))).toBe('wrong-key');
	});

	it('refuses a clip that was changed', () => {
		const sealed = sealClip(key, 'secret');
		const changed = sealed.slice(0, -2) + (sealed.endsWith('AA') ? 'BA' : 'AA');
		expect(failureOf(() => openClip(key, changed))).toBe('cannot-open');
	});

	it("refuses text that isn't a sealed clip", () => {
		expect(failureOf(() => openClip(key, 'hello'))).toBe('malformed');
	});
});
