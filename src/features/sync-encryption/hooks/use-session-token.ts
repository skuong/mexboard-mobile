import { authClient } from '@/features/auth/lib/auth-client';

export function useSessionToken(): string | null {
	const { data: session } = authClient.useSession();
	return session?.session.token ?? null;
}
