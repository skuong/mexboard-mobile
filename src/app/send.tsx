import { router } from 'expo-router';
import { X } from 'lucide-react-native';
import { useState } from 'react';
import { KeyboardAvoidingView, Text, TextInput, View } from 'react-native';
import { Button } from '@/components/button';
import { IconButton } from '@/components/icon-button';
import { PasteFromPhoneClipboardButton } from '@/features/send/components/paste-from-phone-clipboard-button';
import { sendAndSaveClip } from '@/features/send/send-and-save-clip';
import { MAX_CLIP_CONTENT_LENGTH } from '@/features/sync/lib/sync-protocol';
import { useSyncStore } from '@/features/sync/sync-store';
import { useThemeColors } from '@/theme/use-theme-colors';

export default function SendScreen() {
	const colors = useThemeColors();
	const isLive = useSyncStore((state) => state.status === 'live');
	const [text, setText] = useState('');
	const [hasFailed, setHasFailed] = useState(false);
	const isTooLong = text.length > MAX_CLIP_CONTENT_LENGTH;

	const onSend = async () => {
		const wasSent = await sendAndSaveClip(text);
		if (wasSent) router.back();
		else setHasFailed(true);
	};

	return (
		<KeyboardAvoidingView behavior="padding" className="flex-1 bg-background px-5 pt-4">
			<View className="flex-row items-center justify-between pb-4">
				<IconButton icon={X} shape="circle" accessibilityLabel="Close" onPress={router.back} />
				<Text className="text-[17px] font-semibold text-foreground">Send clip</Text>
				<Button
					label="Send"
					onPress={onSend}
					disabled={!isLive || isTooLong || text.trim() === ''}
					className="h-9 px-3.5"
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

			{isTooLong && (
				<Text className="mt-3 text-[13px] leading-5 text-muted">
					Too long to send. Clips can be up to {MAX_CLIP_CONTENT_LENGTH.toLocaleString()}{' '}
					characters.
				</Text>
			)}
			{(!isLive || hasFailed) && (
				<Text className="mt-3 text-[13px] leading-5 text-muted">
					Sending needs a live connection to the sync server. Check the status on the Inbox.
				</Text>
			)}
		</KeyboardAvoidingView>
	);
}
