import { useRouter } from 'expo-router';
import { Laptop } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { Button } from '@/components/button';
import { useThemeColors } from '@/theme/use-theme-colors';
import { useKeyRequestPromptStore } from '../key-request-prompt-store';

/** Shown at the top of Settings while a new device waits for this phone's approval. */
export function KeyRequestBanner() {
	const router = useRouter();
	const colors = useThemeColors();
	const prompt = useKeyRequestPromptStore((state) => state.prompts[0]);
	if (!prompt) return null;

	return (
		<View className="mb-2.5 flex-row items-center gap-3 rounded-2xl border border-border-strong bg-surface p-3.5">
			<Laptop size={20} strokeWidth={1.8} color={colors.foreground} />
			<View className="min-w-0 flex-1">
				<Text numberOfLines={1} className="text-[15px] font-semibold text-foreground">
					{prompt.deviceName} wants your key
				</Text>
				<Text className="text-[13px] text-muted">Check the code before you approve</Text>
			</View>
			<Button label="Review" size="sm" onPress={() => router.push('/approve-device')} />
		</View>
	);
}
