import { Wifi } from 'lucide-react-native';
import { useIsSignedIn } from '@/features/auth/hooks/use-is-signed-in';
import { SettingsSwitchRow } from '@/features/settings/components/settings-switch-row';
import { useSettingsStore } from '@/features/settings/settings-store';
import { fileUploadModule } from '../lib/file-upload-module';

export function SendDirectlyRow() {
	const isSignedIn = useIsSignedIn();
	const sendFilesDirectly = useSettingsStore((state) => state.sendFilesDirectly);
	const setSendFilesDirectly = useSettingsStore((state) => state.setSendFilesDirectly);
	if (!isSignedIn || !fileUploadModule) return null;

	return (
		<SettingsSwitchRow
			icon={Wifi}
			label="Send directly on same network"
			value={sendFilesDirectly}
			onValueChange={setSendFilesDirectly}
		/>
	);
}
