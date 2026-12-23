import clsx from 'clsx';
import { Check } from 'lucide-react-native';
import { View } from 'react-native';
import { useThemeColors } from '@/theme/use-theme-colors';

/** The round check at the end of a Send to row: filled when chosen, an empty ring when not. */
export function ChoiceCheck({ isChosen }: { isChosen: boolean }) {
	const colors = useThemeColors();

	return (
		<View
			className={clsx(
				'size-[22px] items-center justify-center rounded-full',
				isChosen ? 'bg-primary' : 'border-[1.5px] border-border-strong',
			)}
		>
			{isChosen && <Check size={14} strokeWidth={3} color={colors.background} />}
		</View>
	);
}
