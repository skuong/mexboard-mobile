import { authClient } from '@/features/auth/lib/auth-client';

/** Null while signed out. */
export function useAccountId(): string | null {
	const { data: session } = authClient.useSession();
	return session?.user.id ?? null;
}
