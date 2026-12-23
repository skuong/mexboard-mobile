import clsx from 'clsx';
import type { LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { DeviceTile } from '@/features/devices/components/device-tile';
import { ChoiceCheck } from './choice-check';

type SendToRowProps = {
	label: string;
	icon: LucideIcon;
	/** The line under the label, such as whether the device is connected. */
	details: ReactNode;
	isChosen: boolean;
	isUnavailable?: boolean;
	isLast: boolean;
	onPress: () => void;
};

/** One choice in the Send to list: all devices, or a single device. */
export function SendToRow({
	label,
	icon,
	details,
	isChosen,
	isUnavailable = false,
	isLast,
	onPress,
}: SendToRowProps) {
	return (
		<Pressable
			onPress={onPress}
			disabled={isUnavailable}
			accessibilityRole="checkbox"
			accessibilityLabel={label}
			accessibilityState={{ checked: isChosen, disabled: isUnavailable }}
			className={clsx(
				'flex-row items-center gap-3 px-3.5 py-3 active:opacity-80',
				!isLast && 'border-b border-border',
				isUnavailable && 'opacity-45',
			)}
		>
			<DeviceTile icon={icon} />
			<View className="min-w-0 flex-1">
				<Text numberOfLines={1} className="text-[15px] font-medium text-foreground">
					{label}
				</Text>
				<View className="mt-1">{details}</View>
			</View>
			<ChoiceCheck isChosen={isChosen} />
		</Pressable>
	);
}
