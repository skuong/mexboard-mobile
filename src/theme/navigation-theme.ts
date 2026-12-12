import { DarkTheme, DefaultTheme, type Theme } from 'expo-router/react-navigation';
import { colors, type ThemeColors } from '@/theme/colors';

function createNavigationTheme(baseTheme: Theme, palette: ThemeColors): Theme {
	return {
		...baseTheme,
		colors: {
			...baseTheme.colors,
			primary: palette.foreground,
			background: palette.background,
			card: palette.background,
			text: palette.foreground,
			border: palette.border,
			notification: palette.foreground,
		},
	};
}

/** React Navigation themes that match the black & white tokens, so screen edges never flash. */
export const navigationThemes = {
	light: createNavigationTheme(DefaultTheme, colors.light),
	dark: createNavigationTheme(DarkTheme, colors.dark),
};
