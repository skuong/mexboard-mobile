import { router } from 'expo-router';
import { ChevronRight, UserX } from 'lucide-react-native';
import { SettingsRow } from '@/features/settings/components/settings-row';
import { useThemeColors } from '@/theme/use-theme-colors';

export function DeleteAccountRow() {
	const colors = useThemeColors();

	return (
		<SettingsRow
			icon={UserX}
			label="Delete account"
			onPress={() => router.push('/delete-account')}
			accessory={<ChevronRight size={17} strokeWidth={1.8} color={colors.muted} />}
		/>
	);
}
