import { useEffect, useRef } from 'react';
import { checkSyncKeyRequest, type WaitingRequest } from '../lib/ask-for-sync-key';

const CHECK_EVERY_MS = 3000;

/**
 * Checks every few seconds whether another device answered the request. On
 * approval the key is saved and the status changes to on, which replaces the
 * waiting screen. A denial or an expired request ends the checks and is
 * passed to `onEnded`; a failed check is passed to `onError` and the checks
 * go on, since the network may come back.
 */
type SyncKeyRequestChecks = {
	sessionToken: string | null;
	/** The request being waited on; checks stop while this is null. */
	request: WaitingRequest | null;
	onEnded: (reason: string) => void;
	onError: (message: string) => void;
};

export function useSyncKeyRequestChecks({
	sessionToken,
	request,
	onEnded,
	onError,
}: SyncKeyRequestChecks) {
	const handlers = useRef({ onEnded, onError });
	handlers.current = { onEnded, onError };

	useEffect(() => {
		if (!sessionToken || !request) return;
		let checking = false;
		const timer = setInterval(async () => {
			if (checking) return;
			checking = true;
			try {
				const outcome = await checkSyncKeyRequest(sessionToken);
				if (outcome === 'waiting' || outcome === 'approved') return;
				handlers.current.onEnded(
					outcome === 'denied' ? 'The request was denied.' : 'The request expired.',
				);
			} catch (error) {
				handlers.current.onError(
					error instanceof Error ? error.message : 'Could not check the request',
				);
			} finally {
				checking = false;
			}
		}, CHECK_EVERY_MS);
		return () => clearInterval(timer);
	}, [sessionToken, request]);
}
