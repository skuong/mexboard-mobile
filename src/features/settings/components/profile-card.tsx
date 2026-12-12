import { Text, View } from 'react-native';
import { authClient } from '@/features/auth/lib/auth-client';
import { useActiveSubscription } from '@/features/subscription/hooks/use-active-subscription';

/** "Focus" is the paid plan's name in Polar. */
function getPlanLabel({
	hasActiveSubscription,
	isPaidPlan,
}: {
	hasActiveSubscription: boolean;
	isPaidPlan: boolean;
}) {
	if (!hasActiveSubscription) return 'No plan';
	return isPaidPlan ? 'Focus' : 'Free';
}

export function ProfileCard() {
	const { data: session } = authClient.useSession();
	const { hasActiveSubscription, isPaidPlan, isPending } = useActiveSubscription();

	if (!session) return null;

	const { name, email } = session.user;
	const displayName = name || email.split('@')[0];
	const initial = displayName.charAt(0).toUpperCase();

	return (
		<View className="mb-2.5 flex-row items-center gap-3 rounded-2xl border border-border p-3.5">
			<View className="size-11 items-center justify-center rounded-full bg-primary">
				<Text className="text-lg font-bold text-on-primary">{initial}</Text>
			</View>
			<View className="min-w-0 flex-1">
				<Text numberOfLines={1} className="text-base font-semibold text-foreground">
					{displayName}
				</Text>
				<Text numberOfLines={1} className="text-[13px] text-muted">
					{email}
				</Text>
			</View>
			{!isPending && (
				<View className="rounded-full border border-border-strong px-2 py-0.5">
					<Text className="text-[11.5px] font-semibold text-foreground">
						{getPlanLabel({ hasActiveSubscription, isPaidPlan })}
					</Text>
				</View>
			)}
		</View>
	);
}
