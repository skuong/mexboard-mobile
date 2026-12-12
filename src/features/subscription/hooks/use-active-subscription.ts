import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/constants/query-keys';
import { authClient } from '@/features/auth/lib/auth-client';

/**
 * The signed-in user's plan. Syncing needs one, free or paid; the server gives every new
 * account the free plan, so a signed-in user normally has one.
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

	// Right after upgrading, the free plan can still be active next to the paid one
	// until the server ends it, so the paid plan wins.
	const subscriptions = customerState?.activeSubscriptions ?? [];
	const activeSubscription =
		subscriptions.find((subscription) => subscription.amount > 0) ?? subscriptions[0] ?? null;

	return {
		activeSubscription,
		hasActiveSubscription: activeSubscription !== null,
		isPaidPlan: (activeSubscription?.amount ?? 0) > 0,
		isPending,
	};
}
