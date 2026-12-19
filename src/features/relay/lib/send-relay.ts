import { useSyncStore } from '@/features/sync/sync-store';
import { getUsableSyncKey } from '@/features/sync-encryption/sync-encryption-store';
import { createEnvelope, sealEnvelope } from './relay-envelope';

/**
 * Sends a message straight to the user's other connected devices, or to the
 * chosen ones. It is always sealed, so nothing goes while this phone has no
 * sync key. Returns false when it couldn't go.
 */
export function sendRelayMessage(body: unknown, toDeviceIds?: string[]): boolean {
	const key = getUsableSyncKey();
	if (!key) return false;
	const payload = sealEnvelope(key, createEnvelope(body, Date.now()));
	return useSyncStore.getState().sendRelay({ payload, toDeviceIds });
}
