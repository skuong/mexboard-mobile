import { Platform } from 'react-native';
import { authClient } from '@/features/auth/lib/auth-client';

/**
 * Whether this phone holds a session, which the server may still have ended. Browsers keep
 * theirs out of reach, so on web only the server can tell.
 */
export function hasStoredSession(): boolean {
	return Platform.OS === 'web' || authClient.getCookie() !== '';
}
