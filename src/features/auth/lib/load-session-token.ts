import { authClient } from './auth-client';

/**
 * The signed-in session's token, for code that runs outside React, such as the
 * Send clipboard tile's task. Null when signed out. Throws when the server
 * can't be reached.
 */
export async function loadSessionToken(): Promise<string | null> {
	const { data, error } = await authClient.getSession();
	if (error) throw new Error(`Could not check the session (${error.status})`);
	return data?.session.token ?? null;
}
