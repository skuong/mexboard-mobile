import { isFresh, MAX_CLOCK_DIFFERENCE_MS, type RelayEnvelope } from './relay-envelope';

/**
 * Remembers the relay messages seen lately, so one the server sends again is
 * dropped. Older messages are dropped anyway, so ids are only kept that long.
 */
export class RelayReplayGuard {
	private readonly seen = new Map<string, number>();

	/** True the first time a fresh message arrives; false for a replay. */
	accept(envelope: RelayEnvelope, now: number): boolean {
		if (!isFresh(envelope, now)) return false;
		for (const [id, receivedAt] of this.seen) {
			if (now - receivedAt > 2 * MAX_CLOCK_DIFFERENCE_MS) this.seen.delete(id);
		}
		if (this.seen.has(envelope.id)) return false;
		this.seen.set(envelope.id, now);
		return true;
	}

	/** How many ids it remembers, for tests. */
	get size(): number {
		return this.seen.size;
	}
}
