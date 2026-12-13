import { useCallback, useEffect, useState } from 'react';
import { askForSyncKey, currentSyncKeyRequest } from '../lib/ask-for-sync-key';
import { useSessionToken } from './use-session-token';
import { useSyncKeyRequestChecks } from './use-sync-key-request-checks';

type WaitingRequest = { pairingCode: string; expiresAt: number };

/**
 * Asks the user's other devices for the sync key, once. If this phone is
 * already waiting on a request that hasn't expired, that one is shown again
 * instead of sending a new one, so reopening the screen doesn't prompt the
 * other devices a second time. A new request is only sent when the user asks.
 */
export function useSyncKeyRequest() {
	const sessionToken = useSessionToken();
	const [request, setRequest] = useState<WaitingRequest | null>(null);
	const [problem, setProblem] = useState<string | null>(null);

	const ask = useCallback(async () => {
		if (!sessionToken) return;
		setProblem(null);
		try {
			setRequest(await askForSyncKey(sessionToken));
		} catch (error) {
			setProblem(error instanceof Error ? error.message : 'Could not ask for the key');
		}
	}, [sessionToken]);

	useEffect(() => {
		const waiting = currentSyncKeyRequest();
		if (waiting) setRequest(waiting);
		else void ask();
	}, [ask]);

	useSyncKeyRequestChecks(
		sessionToken,
		request,
		(reason) => {
			setRequest(null);
			setProblem(reason);
		},
		setProblem,
	);

	return { request, problem, askAgain: () => void ask() };
}
