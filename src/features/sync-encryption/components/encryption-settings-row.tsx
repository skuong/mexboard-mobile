import { useRouter } from 'expo-router';
import { ChevronRight, ShieldCheck } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { SettingsRow } from '@/features/settings/components/settings-row';
import { useThemeColors } from '@/theme/use-theme-colors';
import { useSyncEncryptionStatus } from '../hooks/use-sync-encryption-status';

const STATUS_LABEL = {
	unknown: '',
	off: 'Off',
	'turned-off-elsewhere': 'Paused',
	on: 'On',
	'needs-approval': 'Needs approval',
	'check-security-code': 'Check code',
};

/** Opens the encryption screen from Settings, showing whether encryption is on. */
export function EncryptionSettingsRow() {
	const router = useRouter();
	const colors = useThemeColors();
	const status = useSyncEncryptionStatus();

	return (
		<SettingsRow
			icon={ShieldCheck}
			label="End-to-end encryption"
			onPress={() => router.push('/encryption')}
			accessory={
				<View className="flex-row items-center gap-1">
					<Text className="text-[15px] text-muted">{STATUS_LABEL[status.state]}</Text>
					<ChevronRight size={16} strokeWidth={1.8} color={colors.muted} />
				</View>
			}
		/>
	);
}
