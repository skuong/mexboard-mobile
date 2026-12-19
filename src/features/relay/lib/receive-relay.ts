import { getUsableSyncKey } from '@/features/sync-encryption/sync-encryption-store';
import { openEnvelope } from './relay-envelope';
import { RelayReplayGuard } from './replay-guard';

/** A relay message from another of the user's devices, already opened. */
export type ReceivedRelayMessage = { fromDeviceId: string; body: unknown };

type RelayListener = (message: ReceivedRelayMessage) => void;

const listeners = new Set<RelayListener>();
const replayGuard = new RelayReplayGuard();

/** Calls back with each relay message this phone gets. Returns a function that stops listening. */
export function onRelayMessage(listener: RelayListener) {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}

/**
 * Opens a relay message and hands its body to the listeners. One that doesn't
 * open, is old or was seen before is dropped.
 */
export function receiveRelay(fromDeviceId: string, payload: string) {
	const key = getUsableSyncKey();
	if (!key) return;
	try {
		const envelope = openEnvelope(key, payload);
		if (!replayGuard.accept(envelope, Date.now())) return;
		for (const listener of listeners) listener({ fromDeviceId, body: envelope.body });
	} catch (error) {
		console.warn('Dropped a relay message that did not open', error);
	}
}
