import clsx from 'clsx';
import type { LucideIcon } from 'lucide-react-native';
import { ActivityIndicator, Pressable, Text } from 'react-native';
import { useThemeColors } from '@/theme/use-theme-colors';

type ButtonProps = {
	label: string;
	onPress: () => void;
	variant?: 'primary' | 'secondary';
	/** md is the full-width form button; sm fits in a header bar. */
	size?: 'md' | 'sm';
	icon?: LucideIcon;
	isLoading?: boolean;
	disabled?: boolean;
	className?: string;
};

/** Primary is solid (white on black in dark mode); secondary is outlined. */
export function Button({
	label,
	onPress,
	variant = 'primary',
	size = 'md',
	icon: Icon,
	isLoading = false,
	disabled = false,
	className,
}: ButtonProps) {
	const colors = useThemeColors();
	const isPrimary = variant === 'primary';
	const contentColor = isPrimary ? colors.background : colors.foreground;

	return (
		<Pressable
			onPress={onPress}
			disabled={disabled || isLoading}
			accessibilityRole="button"
			accessibilityState={{ disabled: disabled || isLoading, busy: isLoading }}
			className={clsx(
				'flex-row items-center justify-center gap-2 border active:opacity-80',
				size === 'md' ? 'h-12 rounded-xl px-4' : 'h-9 rounded-full px-4',
				isPrimary ? 'border-primary bg-primary' : 'border-border-strong bg-transparent',
				(disabled || isLoading) && 'opacity-40',
				className,
			)}
		>
			{isLoading ? (
				<ActivityIndicator color={contentColor} />
			) : (
				Icon && <Icon size={18} strokeWidth={2} color={contentColor} />
			)}
			<Text
				className={clsx(
					'font-semibold',
					size === 'md' ? 'text-[15px]' : 'text-[14px]',
					isPrimary ? 'text-on-primary' : 'text-foreground',
				)}
			>
				{label}
			</Text>
		</Pressable>
	);
}
