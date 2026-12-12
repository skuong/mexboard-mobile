import clsx from 'clsx';
import type { LucideIcon } from 'lucide-react-native';
import { Pressable } from 'react-native';
import { useThemeColors } from '@/theme/use-theme-colors';

type IconButtonProps = {
	icon: LucideIcon;
	/** Read aloud by screen readers, since the button has no visible text. */
	accessibilityLabel: string;
	onPress: () => void;
	shape?: 'square' | 'circle';
	className?: string;
};

export function IconButton({
	icon: Icon,
	accessibilityLabel,
	onPress,
	shape = 'square',
	className,
}: IconButtonProps) {
	const colors = useThemeColors();

	return (
		<Pressable
			onPress={onPress}
			accessibilityRole="button"
			accessibilityLabel={accessibilityLabel}
			hitSlop={6}
			className={clsx(
				'items-center justify-center active:opacity-70',
				shape === 'square'
					? 'size-12 rounded-xl border border-border-strong'
					: 'size-8 rounded-full bg-surface-strong',
				className,
			)}
		>
			<Icon size={shape === 'square' ? 18 : 16} strokeWidth={1.9} color={colors.foreground} />
		</Pressable>
	);
}
