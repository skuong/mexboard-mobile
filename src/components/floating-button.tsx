import clsx from 'clsx';
import type { LucideIcon } from 'lucide-react-native';
import { Pressable, Text } from 'react-native';
import { useThemeColors } from '@/theme/use-theme-colors';

type FloatingButtonProps = {
	label: string;
	icon: LucideIcon;
	/** What it does in full, for screen readers. */
	accessibilityLabel: string;
	onPress: () => void;
	variant?: 'primary' | 'secondary';
};

/** A pill that floats over the end of a list. Place it with a parent. */
export function FloatingButton({
	label,
	icon: Icon,
	accessibilityLabel,
	onPress,
	variant = 'primary',
}: FloatingButtonProps) {
	const colors = useThemeColors();
	const isPrimary = variant === 'primary';

	return (
		<Pressable
			onPress={onPress}
			accessibilityRole="button"
			accessibilityLabel={accessibilityLabel}
			className={clsx(
				'h-13 flex-row items-center gap-2 rounded-full border pl-4 pr-5 shadow-lg active:opacity-85',
				isPrimary ? 'border-primary bg-primary' : 'border-border-strong bg-background',
			)}
		>
			<Icon size={18} strokeWidth={2.2} color={isPrimary ? colors.background : colors.foreground} />
			<Text
				className={clsx(
					'text-[15px] font-semibold',
					isPrimary ? 'text-on-primary' : 'text-foreground',
				)}
			>
				{label}
			</Text>
		</Pressable>
	);
}
