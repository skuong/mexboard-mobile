import * as Clipboard from 'expo-clipboard';
import { ClipboardPaste } from 'lucide-react-native';
import { FloatingButton } from '@/components/floating-button';
import { saveTextOnPhone } from '@/features/clipboard/lib/save-text-on-phone';

/** Saves what was last copied on this phone as a clip, on this phone only. */
export function SaveClipboardButton() {
	return (
		<FloatingButton
			label="Save"
			icon={ClipboardPaste}
			variant="secondary"
			accessibilityLabel="Save what you copied on this phone"
			onPress={async () => saveTextOnPhone(await Clipboard.getStringAsync())}
		/>
	);
}
