import clsx from 'clsx';
import type { LucideIcon } from 'lucide-react-native';
import { Pressable, Text } from 'react-native';
import { useThemeColors } from '@/theme/use-theme-colors';

type ReceivedFileActionRowProps = {
	icon: LucideIcon;
	label: string;
	onPress: () => void;
	isLast?: boolean;
};

/** One thing to do with a received file: save, open, share or delete it. */
export function ReceivedFileActionRow({
	icon: Icon,
	label,
	onPress,
	isLast = false,
}: ReceivedFileActionRowProps) {
	const colors = useThemeColors();
	return (
		<Pressable
			onPress={onPress}
			accessibilityRole="button"
			className={clsx(
				'flex-row items-center gap-3 px-4 py-3.5 active:bg-surface-strong',
				!isLast && 'border-b border-border',
			)}
		>
			<Icon size={18} strokeWidth={1.8} color={colors.foreground} />
			<Text className="flex-1 text-[15px] text-foreground">{label}</Text>
		</Pressable>
	);
}
