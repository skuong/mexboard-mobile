import { useEffect } from 'react';
import { Appearance, Platform } from 'react-native';
import { useSettingsStore } from '@/features/settings/settings-store';

export function useApplyThemePreference() {
	const themePreference = useSettingsStore((state) => state.themePreference);

	useEffect(() => {
		// React Native Web can't override the browser's color scheme.
		if (Platform.OS === 'web') return;
		Appearance.setColorScheme(themePreference === 'system' ? 'unspecified' : themePreference);
	}, [themePreference]);
}
