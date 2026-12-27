import { authClient } from '@/features/auth/lib/auth-client';

/** For code outside React. Null while signed out. */
export function getSignedInAccountId(): string | null {
	return authClient.$store.atoms.session?.get().data?.user.id ?? null;
}
