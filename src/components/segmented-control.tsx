import clsx from 'clsx';
import { Pressable, Text, View } from 'react-native';

type SegmentedControlProps<Value extends string> = {
	options: { value: Value; label: string }[];
	selectedValue: Value;
	onChange: (value: Value) => void;
	/** Spreads the options across the full width, as tabs at the top of a sheet. */
	isFullWidth?: boolean;
};

export function SegmentedControl<Value extends string>({
	options,
	selectedValue,
	onChange,
	isFullWidth = false,
}: SegmentedControlProps<Value>) {
	return (
		<View className="flex-row rounded-[10px] bg-surface-strong p-[3px]" accessibilityRole="tablist">
			{options.map((option) => {
				const isSelected = option.value === selectedValue;
				return (
					<Pressable
						key={option.value}
						onPress={() => onChange(option.value)}
						accessibilityRole="tab"
						accessibilityState={{ selected: isSelected }}
						className={clsx(
							'rounded-lg px-2.5 py-1.5',
							isFullWidth && 'flex-1 items-center py-2',
							isSelected && 'border border-border-strong bg-background',
						)}
					>
						<Text
							className={clsx(
								isFullWidth ? 'text-[14px]' : 'text-[13px]',
								isSelected ? 'text-foreground' : 'text-muted',
								isFullWidth && isSelected && 'font-semibold',
							)}
						>
							{option.label}
						</Text>
					</Pressable>
				);
			})}
		</View>
	);
}
