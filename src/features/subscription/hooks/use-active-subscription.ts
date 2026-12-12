import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants/query-keys';
import { authClient } from '@/features/auth/lib/auth-client';

/**
 * Whether the signed-in user has a plan, free or paid. Syncing needs one; the server gives
 * every new account the free plan, so this is normally true once signed in.
 */
export function useActiveSubscription() {
	const { data: session } = authClient.useSession();

	const { data: customerState, isPending } = useQuery({
		queryKey: [QUERY_KEYS.POLAR_CUSTOMER_STATE, session?.user.id],
		queryFn: async () => {
			const { data } = await authClient.customer.state();
			return data;
		},
		enabled: !!session,
	});

	const activeSubscription = customerState?.activeSubscriptions[0] ?? null;

	return {
		activeSubscription,
		hasActiveSubscription: !!activeSubscription,
		isPending,
	};
}
