/**
 * Raw color values for places that can't use Tailwind classes (icons, native tabs, status bar).
 * Keep in sync with the CSS variables in src/global.css.
 */
export const colors = {
	light: {
		background: '#ffffff',
		surface: '#f7f7f7',
		surfaceStrong: '#efefef',
		border: '#e6e6e6',
		borderStrong: '#d4d4d4',
		foreground: '#000000',
		muted: '#6b6b6b',
		subtle: '#a3a3a3',
	},
	dark: {
		background: '#000000',
		surface: '#0a0a0a',
		surfaceStrong: '#141414',
		border: '#1f1f1f',
		borderStrong: '#2a2a2a',
		foreground: '#ffffff',
		muted: '#a3a3a3',
		subtle: '#5c5c5c',
	},
} as const;

export type ThemeColors = (typeof colors)[keyof typeof colors];
