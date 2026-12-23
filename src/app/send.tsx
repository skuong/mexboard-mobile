import { router, useLocalSearchParams } from 'expo-router';
import { X } from 'lucide-react-native';
import { useState } from 'react';
import { KeyboardAvoidingView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/button';
import { IconButton } from '@/components/icon-button';
import type { UserDevice } from '@/features/devices/devices-query';
import { useOtherDevices } from '@/features/devices/hooks/use-other-devices';
import { PasteFromPhoneClipboardButton } from '@/features/send/components/paste-from-phone-clipboard-button';
import { SendToPicker } from '@/features/send/components/send-to-picker';
import { describeSendProblem } from '@/features/send/lib/describe-send-problem';
import type { SendOutcome } from '@/features/send/lib/send-outcome';
import { sendAndSaveClip } from '@/features/send/send-and-save-clip';
import { MAX_CLIP_CONTENT_LENGTH } from '@/features/sync/lib/sync-protocol';
import { useSessionToken } from '@/features/sync-encryption/hooks/use-session-token';
import { useThemeColors } from '@/theme/use-theme-colors';

export default function SendScreen() {
	const colors = useThemeColors();
	const sessionToken = useSessionToken();
	// Text shared to Mexboard from another app arrives as a param.
	const { text: sharedText } = useLocalSearchParams<{ text?: string }>();
	const [text, setText] = useState(sharedText ?? '');
	const [problem, setProblem] = useState<Exclude<SendOutcome, 'sent'> | null>(null);
	const otherDevices = useOtherDevices();
	const [chosenDevices, setChosenDevices] = useState<UserDevice[]>([]);
	const isTooLong = text.length > MAX_CLIP_CONTENT_LENGTH;

	const onSend = async () => {
		if (!sessionToken) return;
		const outcome = await sendAndSaveClip(text, chosenDevices, sessionToken);
		if (outcome === 'sent') router.back();
		else setProblem(outcome);
	};

	return (
		// SafeAreaView measures the modal itself: on Android it fills the screen and needs the status
		// bar inset; on iOS the sheet already starts below it, so the inset there is 0.
		<SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.background }}>
			<KeyboardAvoidingView behavior="padding" className="flex-1 px-5 pt-4">
				<View className="flex-row items-center justify-between pb-4">
					<IconButton icon={X} shape="circle" accessibilityLabel="Close" onPress={router.back} />
					<Text className="text-[17px] font-semibold text-foreground">Send clip</Text>
					<Button
						label="Send"
						onPress={onSend}
						size="sm"
						disabled={!sessionToken || isTooLong || text.trim() === ''}
					/>
				</View>

				<View className="min-h-52 rounded-2xl border border-border p-4">
					<TextInput
						value={text}
						onChangeText={setText}
						placeholder="Type or paste something to send"
						placeholderTextColor={colors.subtle}
						multiline
						autoFocus
						textAlignVertical="top"
						className="min-h-32 flex-1 font-mono outline-none text-[14.5px] leading-[22px] text-foreground"
					/>
					<View className="mt-3 flex-row items-center justify-between">
						<PasteFromPhoneClipboardButton onPaste={setText} />
						<Text className="text-[12.5px] text-subtle">{text.length} chars</Text>
					</View>
				</View>

				<SendToPicker
					devices={otherDevices}
					chosenDevices={chosenDevices}
					onChange={setChosenDevices}
				/>

				{isTooLong && (
					<Text className="mt-3 text-[13px] leading-5 text-muted">
						Too long to send. Clips can be up to {MAX_CLIP_CONTENT_LENGTH.toLocaleString()}{' '}
						characters.
					</Text>
				)}
				{problem && (
					<Text className="mt-3 text-[13px] leading-5 text-muted">
						{describeSendProblem(problem)}
					</Text>
				)}
			</KeyboardAvoidingView>
		</SafeAreaView>
	);
}
