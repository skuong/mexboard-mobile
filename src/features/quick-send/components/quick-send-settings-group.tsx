import { ClipboardPaste, FileUp } from 'lucide-react-native';
import { SendDirectlyRow } from '@/features/file-transfers/components/send-directly-row';
import { SettingsGroup } from '@/features/settings/components/settings-group';
import { quickSendModule } from '../lib/quick-send-module';
import { AddTileRow } from './add-tile-row';

export function QuickSendSettingsGroup() {
	if (!quickSendModule) return null;

	return (
		<SettingsGroup title="Sending">
			<AddTileRow tile="send-clipboard" label="Add Send clipboard tile" icon={ClipboardPaste} />
			<AddTileRow tile="send-files" label="Add Send files tile" icon={FileUp} />
			<SendDirectlyRow />
		</SettingsGroup>
	);
}
