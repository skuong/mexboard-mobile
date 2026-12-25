import { router } from 'expo-router';
import { useEffect, useRef } from 'react';
import { useSendLinkStore } from '../send-link-store';

/**
 * Opens the Send sheet a tile asked for while the phone was signed out, once
 * the user signs in. `isSignedIn` is null until the session has been checked.
 */
export function useOpenSendAfterSignIn(isSignedIn: boolean | null) {
	const wasSignedIn = useRef(isSignedIn);

	useEffect(() => {
		const hasJustSignedIn = isSignedIn && wasSignedIn.current === false;
		wasSignedIn.current = isSignedIn;
		const { requestedKind } = useSendLinkStore.getState();
		if (!hasJustSignedIn || !requestedKind) return;
		router.push({ pathname: '/send', params: { kind: requestedKind } });
	}, [isSignedIn]);
}
