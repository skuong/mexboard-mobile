import { Moon } from 'lucide-react-native';
import { SegmentedControl } from '@/components/segmented-control';
import { SettingsRow } from '@/features/settings/components/settings-row';
import { type ThemePreference, useSettingsStore } from '@/features/settings/settings-store';

const THEME_OPTIONS: { value: ThemePreference; label: string }[] = [
	{ value: 'system', label: 'Auto' },
	{ value: 'light', label: 'Light' },
	{ value: 'dark', label: 'Dark' },
];

export function ThemePickerRow() {
	const themePreference = useSettingsStore((state) => state.themePreference);
	const setThemePreference = useSettingsStore((state) => state.setThemePreference);

	return (
		<SettingsRow
			icon={Moon}
			label="Theme"
			accessory={
				<SegmentedControl
					options={THEME_OPTIONS}
					selectedValue={themePreference}
					onChange={setThemePreference}
				/>
			}
		/>
	);
}
