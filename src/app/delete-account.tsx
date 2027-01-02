import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { KeyboardAvoidingView, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { IconButton } from '@/components/icon-button';
import { DeleteAccountForm } from '@/features/account-deletion/components/delete-account-form';
import { DeletionConsequences } from '@/features/account-deletion/components/deletion-consequences';
import { authClient } from '@/features/auth/lib/auth-client';
import { useThemeColors } from '@/theme/use-theme-colors';

export default function DeleteAccountScreen() {
	const colors = useThemeColors();
	const { data: session } = authClient.useSession();
	if (!session) return null;

	return (
		<SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.background }}>
			<View className="flex-row items-center gap-2 px-5 pb-2 pt-2">
				<IconButton
					icon={ChevronLeft}
					shape="circle"
					accessibilityLabel="Back"
					onPress={router.back}
				/>
				<Text className="text-[17px] font-semibold text-foreground">Delete account</Text>
			</View>
			<KeyboardAvoidingView behavior="padding" className="flex-1">
				<ScrollView
					keyboardShouldPersistTaps="handled"
					contentContainerClassName="gap-5 px-5 pb-10 pt-3"
				>
					<DeletionConsequences />
					<DeleteAccountForm session={session} />
				</ScrollView>
			</KeyboardAvoidingView>
		</SafeAreaView>
	);
}
