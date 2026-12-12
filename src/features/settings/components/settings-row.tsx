import type { LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useThemeColors } from '@/theme/use-theme-colors';

type SettingsRowProps = {
	icon: LucideIcon;
	label: string;
	/** Shown on the right: a switch, a value, a chevron. */
	accessory?: ReactNode;
	onPress?: () => void;
};

export function SettingsRow({ icon: Icon, label, accessory, onPress }: SettingsRowProps) {
	const colors = useThemeColors();
	const content = (
		<View className="h-13 flex-row items-center gap-3 px-3.5">
			<Icon size={18} strokeWidth={1.8} color={colors.muted} />
			<Text className="flex-1 text-[15px] text-foreground">{label}</Text>
			{accessory}
		</View>
	);

	if (!onPress) return content;

	return (
		<Pressable onPress={onPress} accessibilityRole="button" className="active:bg-surface-strong">
			{content}
		</Pressable>
	);
}
