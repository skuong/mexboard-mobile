import { describe, expect, it } from 'vitest';
import { openClip, sealClip } from '@/features/sync-encryption/lib/sealed-clip';
import { sealText } from '@/features/sync-encryption/lib/sealed-text';
import { generateSyncKey } from '@/features/sync-encryption/lib/sync-key';
import {
	createEnvelope,
	isFresh,
	MAX_CLOCK_DIFFERENCE_MS,
	openEnvelope,
	sealEnvelope,
} from '../lib/relay-envelope';
import { RelayReplayGuard } from '../lib/replay-guard';

describe('relay envelopes', () => {
	it('open to what was sealed', () => {
		const key = generateSyncKey();
		const envelope = createEnvelope({ kind: 'presentation-hello' }, 1_000);
		expect(openEnvelope(key, sealEnvelope(key, envelope))).toEqual(envelope);
	});

	it("can't pass for a clip, or a clip for them", () => {
		const key = generateSyncKey();
		expect(() => openClip(key, sealEnvelope(key, createEnvelope({}, 0)))).toThrow();
		expect(() =>
			openEnvelope(key, sealClip(key, '{"v":1,"id":"a","sentAt":0,"body":{}}')),
		).toThrow();
	});

	it('match what the desktop app seals', () => {
		const key = new Uint8Array(32).fill(7);
		const nonce = new Uint8Array(24).fill(9);
		expect(sealText(key, 'relay', 'hello', nonce)).toBe(DESKTOP_SEALED_HELLO);
	});

	it('are stale once older than the clock margin', () => {
		const envelope = createEnvelope({}, 100_000);
		expect(isFresh(envelope, 100_000 + MAX_CLOCK_DIFFERENCE_MS)).toBe(true);
		expect(isFresh(envelope, 100_001 + MAX_CLOCK_DIFFERENCE_MS)).toBe(false);
	});
});

describe('RelayReplayGuard', () => {
	it('takes a message once', () => {
		const guard = new RelayReplayGuard();
		const envelope = createEnvelope({}, 1_000);
		expect(guard.accept(envelope, 1_000)).toBe(true);
		expect(guard.accept(envelope, 2_000)).toBe(false);
	});

	it('forgets ids once their messages would be too old', () => {
		const guard = new RelayReplayGuard();
		guard.accept(createEnvelope({}, 0), 0);
		const later = 3 * MAX_CLOCK_DIFFERENCE_MS;
		guard.accept(createEnvelope({}, later), later);
		expect(guard.size).toBe(1);
	});
});

/** sealText with key bytes all 7, nonce bytes all 9, purpose "relay" and text "hello", from sealed_text.rs's test. */
const DESKTOP_SEALED_HELLO =
	'v1.jGPD5KR2olOvicebL35Ejg.CQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJzMMJvuS3ollSvhIvYexFttDCXM3S';
