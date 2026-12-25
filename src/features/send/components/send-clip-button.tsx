import { router } from 'expo-router';
import { ArrowUp } from 'lucide-react-native';
import { FloatingButton } from '@/components/floating-button';

/** Opens the Send sheet. */
export function SendClipButton() {
	return (
		<FloatingButton
			label="Send"
			icon={ArrowUp}
			accessibilityLabel="Send a clip to your devices"
			onPress={() => router.push('/send')}
		/>
	);
}
