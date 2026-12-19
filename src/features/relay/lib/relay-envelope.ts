import { encodeBase64Url } from '@/features/sync-encryption/lib/base64url';
import { randomBytes } from '@/features/sync-encryption/lib/random-bytes';
import { openText, sealText } from '@/features/sync-encryption/lib/sealed-text';
import { SyncEncryptionError } from '@/features/sync-encryption/lib/sync-encryption-error';
import type { SyncKey } from '@/features/sync-encryption/lib/sync-key';

const PURPOSE = 'relay';
const ENVELOPE_VERSION = 1;
/**
 * How far a message's send time may be from now, either way. Older ones are
 * replays; the margin allows for clocks that differ a little between devices.
 */
export const MAX_CLOCK_DIFFERENCE_MS = 60_000;

/**
 * What a relay message holds once opened. The id and send time let the
 * receiver drop a message the server sends again. Matches the desktop app's
 * relay/envelope.rs.
 */
export type RelayEnvelope = {
	v: 1;
	id: string;
	/** Milliseconds since the epoch, on the sender's clock. */
	sentAt: number;
	body: unknown;
};

export function createEnvelope(body: unknown, sentAt: number): RelayEnvelope {
	return { v: ENVELOPE_VERSION, id: encodeBase64Url(randomBytes(16)), sentAt, body };
}

export function isFresh(envelope: RelayEnvelope, now: number): boolean {
	return Math.abs(now - envelope.sentAt) <= MAX_CLOCK_DIFFERENCE_MS;
}

export function sealEnvelope(key: SyncKey, envelope: RelayEnvelope): string {
	return sealText(key, PURPOSE, JSON.stringify(envelope));
}

/** Throws if the message doesn't open or isn't an envelope. */
export function openEnvelope(key: SyncKey, sealed: string): RelayEnvelope {
	let envelope: Record<string, unknown>;
	try {
		envelope = JSON.parse(openText(key, PURPOSE, sealed));
	} catch (error) {
		if (error instanceof SyncEncryptionError) throw error;
		throw new SyncEncryptionError('malformed');
	}
	const isEnvelope =
		envelope.v === ENVELOPE_VERSION &&
		typeof envelope.id === 'string' &&
		typeof envelope.sentAt === 'number' &&
		'body' in envelope;
	if (!isEnvelope) throw new SyncEncryptionError('malformed');
	return envelope as RelayEnvelope;
}
