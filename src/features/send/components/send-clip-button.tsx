import { router } from 'expo-router';
import { ArrowUp } from 'lucide-react-native';
import { Pressable, Text } from 'react-native';
import { useThemeColors } from '@/theme/use-theme-colors';

/** Floating button that opens the Send screen. */
export function SendClipButton() {
	const colors = useThemeColors();

	return (
		<Pressable
			onPress={() => router.push('/send')}
			accessibilityRole="button"
			accessibilityLabel="Send a clip to your devices"
			className="absolute bottom-6 right-5 h-13 flex-row items-center gap-2 rounded-full bg-primary pl-4 pr-5 shadow-lg active:opacity-85"
		>
			<ArrowUp size={18} strokeWidth={2.2} color={colors.background} />
			<Text className="text-[15px] font-semibold text-on-primary">Send</Text>
		</Pressable>
	);
}
