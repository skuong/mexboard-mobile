import clsx from 'clsx';
import type { LucideIcon } from 'lucide-react-native';
import { Pressable, Text } from 'react-native';
import { useThemeColors } from '@/theme/use-theme-colors';

type PickFilesButtonProps = {
	label: string;
	icon: LucideIcon;
	/** Large while nothing is picked, when picking is all there is to do. */
	isLarge: boolean;
	onPress: () => void;
};

/** Opens one of the phone's pickers from the Files tab. */
export function PickFilesButton({ label, icon: Icon, isLarge, onPress }: PickFilesButtonProps) {
	const colors = useThemeColors();

	return (
		<Pressable
			onPress={onPress}
			accessibilityRole="button"
			className={clsx(
				'items-center justify-center gap-2 border border-border-strong active:opacity-80',
				isLarge ? 'h-28 flex-1 rounded-2xl bg-surface' : 'h-12 flex-auto flex-row rounded-xl px-3',
			)}
		>
			<Icon size={isLarge ? 24 : 18} strokeWidth={1.9} color={colors.foreground} />
			<Text className="text-[15px] font-semibold text-foreground">{label}</Text>
		</Pressable>
	);
}
