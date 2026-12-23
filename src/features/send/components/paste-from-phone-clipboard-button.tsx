import * as Clipboard from 'expo-clipboard';
import { ClipboardPaste } from 'lucide-react-native';
import { Button } from '@/components/button';
import { useThemeColors } from '@/theme/use-theme-colors';

type PasteFromPhoneClipboardButtonProps = {
	onPaste: (text: string) => void;
};

/**
 * On iOS 16+ this is the system Paste button, which reads the clipboard without the
 * "Allow Paste" prompt. Elsewhere it's a regular button.
 */
export function PasteFromPhoneClipboardButton({ onPaste }: PasteFromPhoneClipboardButtonProps) {
	const colors = useThemeColors();

	if (Clipboard.isPasteButtonAvailable) {
		return (
			<Clipboard.ClipboardPasteButton
				acceptedContentTypes={['plain-text']}
				displayMode="iconAndLabel"
				cornerStyle="medium"
				backgroundColor={colors.foreground}
				foregroundColor={colors.background}
				onPress={(data) => {
					if (data.type === 'text') onPaste(data.text);
				}}
				style={{ width: 104, height: 36 }}
			/>
		);
	}

	return (
		<Button
			label="Paste from phone"
			icon={ClipboardPaste}
			variant="secondary"
			size="sm"
			onPress={async () => onPaste(await Clipboard.getStringAsync())}
		/>
	);
}
