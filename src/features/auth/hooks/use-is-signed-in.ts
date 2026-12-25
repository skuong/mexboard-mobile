import { useAccountId } from '@/features/auth/hooks/use-account-id';

/** False for someone using the app without an account. */
export function useIsSignedIn(): boolean {
	return useAccountId() !== null;
}
