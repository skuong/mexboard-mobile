import { Text, View } from 'react-native';
import { useActiveSubscription } from '@/features/subscription/hooks/use-active-subscription';

const CONSEQUENCES = [
	'Your account, devices and everything waiting on our server are deleted.',
	'Slides you published or shared go offline, and you lose slides others shared with you.',
	'Your other devices are signed out. What you saved on them stays there.',
];

const FOCUS_ENDS =
	'Focus ends now, and you lose the rest of the time you paid for. If you want a refund for a payment from the past 14 days, ask for it first.';

export function DeletionConsequences() {
	const { isPaidPlan } = useActiveSubscription();
	const consequences = isPaidPlan ? [FOCUS_ENDS, ...CONSEQUENCES] : CONSEQUENCES;

	return (
		<View className="gap-3 rounded-2xl border border-border bg-surface p-4">
			{consequences.map((consequence) => (
				<View key={consequence} className="flex-row gap-3">
					<View className="mt-2 size-1.5 rounded-full bg-primary" />
					<Text className="flex-1 text-[15px] leading-[22px] text-foreground">{consequence}</Text>
				</View>
			))}
		</View>
	);
}
