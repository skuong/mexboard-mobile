import { useLocalSearchParams } from 'expo-router';
import { KeyboardAvoidingView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SendFilesTab } from '@/features/send/components/send-files-tab';
import { SendSheetHeader } from '@/features/send/components/send-sheet-header';
import { SendTextTab } from '@/features/send/components/send-text-tab';
import { useSendSheetLifecycle } from '@/features/send/hooks/use-send-sheet-lifecycle';
import type { SendKind } from '@/features/send/send-sheet-store';
import { useSendSheetStore } from '@/features/send/send-sheet-store';
import { useThemeColors } from '@/theme/use-theme-colors';

/** One sheet for sending text or files to all of the user's other devices, or some of them. */
export default function SendScreen() {
	const colors = useThemeColors();
	// Text and files shared to Mexboard from another app arrive as params.
	const params = useLocalSearchParams<{ kind?: SendKind; text?: string }>();
	useSendSheetLifecycle(params.kind ?? 'text', params.text);
	const kind = useSendSheetStore((state) => state.kind);

	return (
		<SafeAreaView edges={['bottom']} style={{ flex: 1, backgroundColor: colors.background }}>
			<KeyboardAvoidingView behavior="padding" className="flex-1 px-5 pb-3 pt-6">
				<SendSheetHeader />
				{kind === 'text' ? <SendTextTab /> : <SendFilesTab />}
			</KeyboardAvoidingView>
		</SafeAreaView>
	);
}
