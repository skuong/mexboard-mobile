import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { IconButton } from '@/components/icon-button';
import { EncryptionOffDetails } from '@/features/sync-encryption/components/encryption-off-details';
import { EncryptionOnDetails } from '@/features/sync-encryption/components/encryption-on-details';
import { WaitingForApproval } from '@/features/sync-encryption/components/waiting-for-approval';
import { useSyncEncryptionStatus } from '@/features/sync-encryption/hooks/use-sync-encryption-status';
import { useThemeColors } from '@/theme/use-theme-colors';

export default function EncryptionScreen() {
	const colors = useThemeColors();
	const status = useSyncEncryptionStatus();

	return (
		<SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.background }}>
			<View className="flex-row items-center gap-2 px-5 pb-2 pt-2">
				<IconButton
					icon={ChevronLeft}
					shape="circle"
					accessibilityLabel="Back"
					onPress={router.back}
				/>
				<Text className="text-[17px] font-semibold text-foreground">End-to-end encryption</Text>
			</View>
			<ScrollView contentContainerClassName="px-5 pb-10 pt-3">
				{status.state === 'on' && <EncryptionOnDetails securityCode={status.securityCode} />}
				{status.state === 'off' && <EncryptionOffDetails />}
				{status.state === 'needs-approval' && <WaitingForApproval />}
				{status.state === 'unknown' && (
					<Text className="text-[15px] text-muted">
						Connecting to Mexboard to check encryption…
					</Text>
				)}
			</ScrollView>
		</SafeAreaView>
	);
}
