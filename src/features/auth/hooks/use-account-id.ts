import { authClient } from '@/features/auth/lib/auth-client';

/** The id of the signed-in account, or null while signed out. */
export function useAccountId(): string | null {
	const { data: session } = authClient.useSession();
	return session?.user.id ?? null;
}
