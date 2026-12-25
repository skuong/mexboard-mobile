import { ScrollView, View } from 'react-native';
import { useOtherDevices } from '@/features/devices/hooks/use-other-devices';
import { MAX_CLIP_CONTENT_LENGTH } from '@/features/sync/lib/sync-protocol';
import { useSendText } from '../hooks/use-send-text';
import { describeSendTarget } from '../lib/describe-send-target';
import { useSendSheetStore } from '../send-sheet-store';
import { SendButton } from './send-button';
import { SendTextField } from './send-text-field';
import { SendToList } from './send-to-list';

/** The Send sheet's Text tab: the text, who gets it, and the Send button. */
export function SendTextTab() {
	const { otherDevices } = useOtherDevices();
	const text = useSendSheetStore((state) => state.text);
	const chosenDevices = useSendSheetStore((state) => state.chosenDevices);
	const { send, isSending, failure, canSend } = useSendText();
	const isSendableText = text.trim() !== '' && text.length <= MAX_CLIP_CONTENT_LENGTH;
	const deviceCount = otherDevices.length;

	return (
		<View className="flex-1">
			<ScrollView
				className="flex-1"
				contentContainerClassName="pb-4"
				keyboardShouldPersistTaps="handled"
			>
				<SendTextField />
				<SendToList
					devices={otherDevices}
					allDevicesDetails={deviceCount === 1 ? '1 device' : `${deviceCount} devices`}
				/>
			</ScrollView>
			<SendButton
				target={describeSendTarget(chosenDevices.map((device) => device.name))}
				onPress={send}
				isSending={isSending}
				disabled={!canSend || !isSendableText}
				failure={failure}
			/>
		</View>
	);
}
