import clsx from 'clsx';
import type { LucideIcon } from 'lucide-react-native';
import { ActivityIndicator, Pressable, Text } from 'react-native';
import { useThemeColors } from '@/theme/use-theme-colors';

type ButtonProps = {
	label: string;
	onPress: () => void;
	variant?: 'primary' | 'secondary';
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
				'h-12 flex-row items-center justify-center gap-2 rounded-xl border px-4 active:opacity-80',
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
					'text-[15px] font-semibold',
					isPrimary ? 'text-on-primary' : 'text-foreground',
				)}
			>
				{label}
			</Text>
		</Pressable>
	);
}
