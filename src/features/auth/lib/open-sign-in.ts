import { router } from 'expo-router';

/** What the person was doing when sign-in came up, which the sign-in screen explains. */
export type SignInReason = 'send';

/**
 * Opens the sign-in screen over the current one. It goes away by itself once someone signs in,
 * which leaves them where they were (see AppStack).
 */
export function openSignIn(reason?: SignInReason) {
	router.push({ pathname: '/sign-in', params: reason && { reason } });
}
