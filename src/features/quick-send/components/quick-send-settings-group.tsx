import { ChevronRight, ClipboardPaste } from 'lucide-react-native';
import { SettingsGroup } from '@/features/settings/components/settings-group';
import { SettingsRow } from '@/features/settings/components/settings-row';
import { useThemeColors } from '@/theme/use-theme-colors';
import { addSendClipboardTile } from '../lib/add-send-clipboard-tile';
import { quickSendModule } from '../lib/quick-send-module';

/** Android only: adds the Quick Settings tile that sends the clipboard in one tap. */
export function QuickSendSettingsGroup() {
	const colors = useThemeColors();
	if (!quickSendModule) return null;

	return (
		<SettingsGroup title="Sending">
			<SettingsRow
				icon={ClipboardPaste}
				label="Add Send clipboard tile"
				onPress={addSendClipboardTile}
				accessory={<ChevronRight size={16} strokeWidth={1.8} color={colors.muted} />}
			/>
		</SettingsGroup>
	);
}
