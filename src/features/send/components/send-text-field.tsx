import { X } from 'lucide-react-native';
import { Text, TextInput, View } from 'react-native';
import { Button } from '@/components/button';
import { MAX_CLIP_CONTENT_LENGTH } from '@/features/sync/lib/sync-protocol';
import { useThemeColors } from '@/theme/use-theme-colors';
import { useSendSheetStore } from '../send-sheet-store';
import { PasteFromPhoneClipboardButton } from './paste-from-phone-clipboard-button';

/** The Text tab's box, with Paste from phone and Clear under it. */
export function SendTextField() {
	const colors = useThemeColors();
	const text = useSendSheetStore((state) => state.text);
	const { setText } = useSendSheetStore.getState();

	return (
		<View>
			<View className="min-h-32 rounded-2xl border border-border bg-surface px-4 py-3">
				<TextInput
					value={text}
					onChangeText={setText}
					placeholder="Type or paste something to send"
					placeholderTextColor={colors.subtle}
					multiline
					textAlignVertical="top"
					accessibilityLabel="Text to send"
					className="min-h-24 flex-1 outline-none text-[15.5px] leading-[23px] text-foreground"
				/>
			</View>
			<View className="mt-3 flex-row flex-wrap items-center gap-2">
				<PasteFromPhoneClipboardButton onPaste={setText} />
				{text !== '' && (
					<Button
						label="Clear"
						icon={X}
						variant="secondary"
						size="sm"
						onPress={() => setText('')}
					/>
				)}
			</View>
			{text.length > MAX_CLIP_CONTENT_LENGTH && (
				<Text className="mt-3 text-[13px] leading-5 text-muted">
					Too long to send. Clips can be up to {MAX_CLIP_CONTENT_LENGTH.toLocaleString()}{' '}
					characters.
				</Text>
			)}
		</View>
	);
}
