import { LogIn, type LucideIcon } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { Button } from '@/components/button';
import { openSignIn } from '@/features/auth/lib/open-sign-in';
import { useThemeColors } from '@/theme/use-theme-colors';

type SignInCardProps = {
	icon: LucideIcon;
	title: string;
	/** What an account adds here. */
	description: string;
};

/** Stands in for something that needs an account, and says what signing in would add. */
export function SignInCard({ icon: Icon, title, description }: SignInCardProps) {
	const colors = useThemeColors();

	return (
		<View className="items-center rounded-2xl border border-border bg-surface px-5 py-6">
			<Icon size={26} strokeWidth={1.6} color={colors.foreground} />
			<Text className="mt-3 text-center text-[17px] font-semibold text-foreground">{title}</Text>
			<Text className="mt-1.5 text-center text-[14px] leading-5 text-muted">{description}</Text>
			<Button
				label="Sign in"
				icon={LogIn}
				onPress={() => openSignIn()}
				className="mt-4 self-stretch"
			/>
		</View>
	);
}
