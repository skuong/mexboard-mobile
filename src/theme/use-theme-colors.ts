import { useColorScheme } from 'react-native';
import { colors, type ThemeColors } from '@/theme/colors';

/** Raw colors for the active light/dark scheme. Prefer Tailwind classes where possible. */
export function useThemeColors(): ThemeColors {
	const scheme = useColorScheme();
	return scheme === 'dark' ? colors.dark : colors.light;
}
