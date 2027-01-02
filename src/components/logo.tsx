import { Text, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { useThemeColors } from '@/theme/use-theme-colors';

const LOGO_HEIGHT_TO_WIDTH = 368 / 488;

type LogoProps = {
	showWordmark?: boolean;
	width?: number;
};

export function Logo({ showWordmark = true, width = 32 }: LogoProps) {
	const colors = useThemeColors();

	return (
		<View className="flex-row items-center gap-2.5" accessibilityLabel="Mexboard">
			<Svg
				width={width}
				height={width * LOGO_HEIGHT_TO_WIDTH}
				viewBox="12 72 488 368"
				fill="none"
				stroke={colors.foreground}
				strokeWidth={18}
				strokeLinecap="round"
				strokeLinejoin="round"
			>
				<Path d="M21.7 430.4Q191.6 267.5 359.2 99.9" />
				<Path d="M25.4 422.4 349.2 94.3" />
				<Path d="M356.7 81.5 355 427.5" />
				<Path d="M366.1 90.9Q366.9 260.7 364.9 431.1" />
				<Path d="M186.4 427.5 458.3 158.7V288.5" />
				<Path d="M200.8 421.1 458 159.2" />
				<Path d="M462.2 163.5 462.7 290.8" />
				<Path d="M462.8 353.2A7.9 7.9 0 0 0 454.9 345.6H410.7A7.9 7.9 0 0 0 402.8 353.5V392.2A7.9 7.9 0 0 0 411.4 400.1" />
				<Rect x={428.5} y={369} width={60} height={54.4} rx={7.9} />
			</Svg>
			{showWordmark && (
				<Text className="text-[19px] font-semibold tracking-tight text-foreground">Mexboard</Text>
			)}
		</View>
	);
}
