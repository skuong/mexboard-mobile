import { Check } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useToastStore } from '@/features/toast/toast-store';
import { useThemeColors } from '@/theme/use-theme-colors';

/** An inverted banner at the top of the screen. Render once, at the root. */
export function ToastOverlay() {
	const toast = useToastStore((state) => state.toast);
	const dismissToast = useToastStore((state) => state.dismissToast);
	const insets = useSafeAreaInsets();
	const colors = useThemeColors();

	if (!toast) return null;

	return (
		<Animated.View
			entering={FadeInUp.springify().damping(18)}
			exiting={FadeOutUp.duration(180)}
			style={{ top: insets.top + 8 }}
			className="absolute left-3.5 right-3.5"
		>
			<Pressable
				onPress={dismissToast}
				accessibilityRole="alert"
				className="flex-row items-center gap-3 rounded-2xl bg-primary px-3.5 py-3"
			>
				<View className="size-8 items-center justify-center rounded-lg bg-on-primary/10">
					<Check size={18} strokeWidth={2.4} color={colors.background} />
				</View>
				<View className="flex-1">
					<Text className="text-[15px] font-semibold text-on-primary">{toast.title}</Text>
					{toast.message && (
						<Text numberOfLines={1} className="font-mono text-xs text-on-primary/60">
							{toast.message}
						</Text>
					)}
				</View>
				{toast.action && (
					<Pressable
						onPress={() => {
							toast.action?.onPress();
							dismissToast();
						}}
						className="rounded-lg bg-on-primary/10 px-3 py-2"
					>
						<Text className="text-sm font-semibold text-on-primary">{toast.action.label}</Text>
					</Pressable>
				)}
			</Pressable>
		</Animated.View>
	);
}
