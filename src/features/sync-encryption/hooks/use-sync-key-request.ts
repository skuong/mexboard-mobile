import { useCallback, useEffect, useState } from 'react';
import { askForSyncKey, checkSyncKeyRequest } from '../lib/ask-for-sync-key';
import { useSessionToken } from './use-session-token';

const CHECK_EVERY_MS = 3000;

type WaitingRequest = { pairingCode: string; expiresAt: number };

/**
 * Asks the user's other devices for the sync key and checks every few
 * seconds whether one approved. On approval the key is saved and the status
 * changes to on, which replaces the waiting screen.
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
		void ask();
	}, [ask]);

	useEffect(() => {
		if (!sessionToken || !request) return;
		const timer = setInterval(async () => {
			try {
				const outcome = await checkSyncKeyRequest(sessionToken);
				if (outcome === 'waiting' || outcome === 'approved') return;
				setRequest(null);
				setProblem(outcome === 'denied' ? 'The request was denied.' : 'The request expired.');
			} catch (error) {
				setRequest(null);
				setProblem(error instanceof Error ? error.message : 'Could not check the request');
			}
		}, CHECK_EVERY_MS);
		return () => clearInterval(timer);
	}, [sessionToken, request]);

	return { request, problem, askAgain: () => void ask() };
}
