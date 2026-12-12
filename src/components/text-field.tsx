import clsx from 'clsx';
import type { LucideIcon } from 'lucide-react-native';
import { useState } from 'react';
import { TextInput, type TextInputProps, View } from 'react-native';
import { useThemeColors } from '@/theme/use-theme-colors';

type TextFieldProps = TextInputProps & {
	icon?: LucideIcon;
};

/** A bordered single-line input. The border turns solid while focused. */
export function TextField({ icon: Icon, onFocus, onBlur, ...inputProps }: TextFieldProps) {
	const colors = useThemeColors();
	const [isFocused, setIsFocused] = useState(false);

	return (
		<View
			className={clsx(
				'h-13 flex-row items-center gap-2.5 rounded-xl border px-3.5',
				isFocused ? 'border-foreground' : 'border-border-strong',
			)}
		>
			{Icon && <Icon size={18} strokeWidth={1.8} color={colors.muted} />}
			<TextInput
				{...inputProps}
				placeholderTextColor={colors.subtle}
				onFocus={(event) => {
					setIsFocused(true);
					onFocus?.(event);
				}}
				onBlur={(event) => {
					setIsFocused(false);
					onBlur?.(event);
				}}
				className="h-full flex-1 text-base text-foreground outline-none"
			/>
		</View>
	);
}
