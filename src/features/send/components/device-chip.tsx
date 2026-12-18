import clsx from 'clsx';
import { Check, type LucideIcon } from 'lucide-react-native';
import { Pressable, Text } from 'react-native';
import { useThemeColors } from '@/theme/use-theme-colors';

type DeviceChipProps = {
	label: string;
	/** Shown when the chip isn't chosen; a check mark takes its place when it is. */
	icon?: LucideIcon;
	isChosen: boolean;
	onPress: () => void;
	/** Shown greyed out, after the label, when the device can't be chosen. */
	unavailableReason?: string | null;
};

/** One choice in the Send to picker: all devices, or a single device. */
export function DeviceChip({
	label,
	icon: Icon,
	isChosen,
	onPress,
	unavailableReason,
}: DeviceChipProps) {
	const colors = useThemeColors();
	const LeadingIcon = isChosen ? Check : Icon;

	return (
		<Pressable
			onPress={onPress}
			disabled={!!unavailableReason}
			accessibilityRole="checkbox"
			accessibilityState={{ checked: isChosen, disabled: !!unavailableReason }}
			className={clsx(
				'h-9 flex-row items-center gap-1.5 rounded-full border px-3.5 active:opacity-80',
				isChosen ? 'border-primary bg-primary' : 'border-border-strong bg-transparent',
				unavailableReason && 'opacity-45',
			)}
		>
			{LeadingIcon && (
				<LeadingIcon
					size={15}
					strokeWidth={isChosen ? 2.6 : 1.9}
					color={isChosen ? colors.background : colors.foreground}
				/>
			)}
			<Text
				className={clsx(
					'text-[14px]',
					isChosen ? 'font-semibold text-on-primary' : 'text-foreground',
				)}
			>
				{unavailableReason ? `${label} · ${unavailableReason}` : label}
			</Text>
		</Pressable>
	);
}
