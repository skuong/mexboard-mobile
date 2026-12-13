import { authClient } from '@/features/auth/lib/auth-client';

/** The signed-in session's token, which the encryption routes sign in with. */
export function useSessionToken(): string | null {
	const { data: session } = authClient.useSession();
	return session?.session.token ?? null;
}
