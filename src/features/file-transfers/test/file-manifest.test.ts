import { describe, expect, it } from 'vitest';
import { sealClip } from '@/features/sync-encryption/lib/sealed-clip';
import { SyncEncryptionError } from '@/features/sync-encryption/lib/sync-encryption-error';
import { generateSyncKey, syncKeyFromBase64Url } from '@/features/sync-encryption/lib/sync-key';
import { openManifest, sealManifest } from '../lib/file-manifest';
import type { FileManifest } from '../lib/file-transfer-protocol';
import vectors from './file-transfer-test-vectors.json';

const manifest: FileManifest = {
	v: 1,
	files: [
		{ name: 'Lease draft.pdf', size: 840_000, mimeType: 'application/pdf', key: 'abc' },
		{ name: 'Notes.txt', size: 90_000, mimeType: 'text/plain', key: 'def', encoding: 'zstd' },
	],
};

function failureOf(action: () => unknown) {
	try {
		action();
	} catch (error) {
		if (error instanceof SyncEncryptionError) return error.failure;
	}
	return null;
}

describe('sealed file manifests', () => {
	const key = generateSyncKey();

	it('opens a manifest sealed by libsodium, as the desktop app checks too', () => {
		const vector = vectors.manifest;
		const opened = openManifest(syncKeyFromBase64Url(vector.syncKey), vector.sealed);
		expect(opened).toEqual(vector.manifest);
	});

	it('opens what it sealed', () => {
		expect(openManifest(key, sealManifest(key, manifest))).toEqual(manifest);
	});

	it('refuses a manifest sealed with another key', () => {
		expect(failureOf(() => openManifest(key, sealManifest(generateSyncKey(), manifest)))).toBe(
			'wrong-key',
		);
	});

	it("won't open a clip as a manifest, even with the right key", () => {
		const clip = sealClip(key, JSON.stringify(manifest));
		expect(failureOf(() => openManifest(key, clip))).toBe('cannot-open');
	});

	it('refuses a manifest whose files are malformed', () => {
		const broken = sealManifest(key, { v: 1, files: [{ name: 'x', size: -1 }] } as never);
		expect(failureOf(() => openManifest(key, broken))).toBe('malformed');
	});

	it('refuses an encoding it does not know', () => {
		const file = { ...manifest.files[0], encoding: 'lzma' };
		const unknown = sealManifest(key, { v: 1, files: [file] } as never);
		expect(failureOf(() => openManifest(key, unknown))).toBe('malformed');
	});
});
