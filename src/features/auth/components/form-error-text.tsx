import { CircleAlert } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { useThemeColors } from '@/theme/use-theme-colors';

/** An error message shown under a form. Black & white: an icon and bold text, no red. */
export function FormErrorText({ message }: { message: string | null }) {
	const colors = useThemeColors();
	if (!message) return null;

	return (
		<View accessibilityRole="alert" className="mt-2 flex-row items-center gap-2">
			<CircleAlert size={16} strokeWidth={2} color={colors.foreground} />
			<Text className="flex-1 text-[13px] font-semibold text-foreground">{message}</Text>
		</View>
	);
}
