import type { LucideIcon } from 'lucide-react-native';
import { Switch } from 'react-native';
import { SettingsRow } from '@/features/settings/components/settings-row';
import { useThemeColors } from '@/theme/use-theme-colors';

type SettingsSwitchRowProps = {
	icon: LucideIcon;
	label: string;
	value: boolean;
	onValueChange: (value: boolean) => void;
};

export function SettingsSwitchRow({ icon, label, value, onValueChange }: SettingsSwitchRowProps) {
	const colors = useThemeColors();

	return (
		<SettingsRow
			icon={icon}
			label={label}
			accessory={
				<Switch
					value={value}
					onValueChange={onValueChange}
					accessibilityLabel={label}
					trackColor={{ true: colors.foreground, false: colors.surfaceStrong }}
					thumbColor={value ? colors.background : colors.muted}
					ios_backgroundColor={colors.surfaceStrong}
				/>
			}
		/>
	);
}
