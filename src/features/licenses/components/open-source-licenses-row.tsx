import { router } from 'expo-router';
import { ChevronRight, Scale } from 'lucide-react-native';
import { SettingsRow } from '@/features/settings/components/settings-row';
import { useThemeColors } from '@/theme/use-theme-colors';

export function OpenSourceLicensesRow() {
	const colors = useThemeColors();

	return (
		<SettingsRow
			icon={Scale}
			label="Open source licenses"
			onPress={() => router.push('/licenses')}
			accessory={<ChevronRight size={17} strokeWidth={1.8} color={colors.muted} />}
		/>
	);
}
