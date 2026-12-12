import { Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { useThemeColors } from '@/theme/use-theme-colors';

type LogoProps = {
	showWordmark?: boolean;
	size?: number;
};

/** The Mexboard mark (three slanted strokes and a dot), optionally with the name beside it. */
export function Logo({ showWordmark = true, size = 26 }: LogoProps) {
	const colors = useThemeColors();

	return (
		<View className="flex-row items-center gap-2.5" accessibilityLabel="Mexboard">
			<Svg width={size} height={(size * 22) / 28} viewBox="0 0 28 22" fill="none">
				<Path
					d="M1 21 9 4M7 21 15 4M15 4l4 17M20 13l3 8"
					stroke={colors.foreground}
					strokeWidth={1.7}
					strokeLinecap="round"
				/>
				<Circle cx={24.5} cy={18.5} r={2} stroke={colors.foreground} strokeWidth={1.7} />
			</Svg>
			{showWordmark && (
				<Text className="text-[19px] font-semibold tracking-tight text-foreground">Mexboard</Text>
			)}
		</View>
	);
}
