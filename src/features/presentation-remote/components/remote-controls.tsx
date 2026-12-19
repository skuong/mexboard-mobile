import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { useThemeColors } from '@/theme/use-theme-colors';
import { pressRemoteButton } from '../lib/press-remote-button';

/** The big Back and Next buttons, sized for a thumb. */
export function RemoteControls() {
	const colors = useThemeColors();
	return (
		<View className="flex-row gap-3">
			<Pressable
				onPress={() => pressRemoteButton('previous')}
				accessibilityRole="button"
				accessibilityLabel="Back"
				className="h-16 flex-1 flex-row items-center justify-center gap-2 rounded-2xl border border-border bg-surface active:opacity-70"
			>
				<ChevronLeft size={22} color={colors.foreground} />
				<Text className="text-[18px] font-semibold text-foreground">Back</Text>
			</Pressable>
			<Pressable
				onPress={() => pressRemoteButton('next')}
				accessibilityRole="button"
				accessibilityLabel="Next"
				className="h-16 flex-[2] flex-row items-center justify-center gap-2 rounded-2xl bg-primary active:opacity-80"
			>
				<Text className="text-[18px] font-semibold text-on-primary">Next</Text>
				<ChevronRight size={22} color={colors.background} />
			</Pressable>
		</View>
	);
}
