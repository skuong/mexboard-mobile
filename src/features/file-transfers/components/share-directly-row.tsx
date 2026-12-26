import { Wifi } from 'lucide-react-native';
import { useIsSignedIn } from '@/features/auth/hooks/use-is-signed-in';
import { SettingsSwitchRow } from '@/features/settings/components/settings-switch-row';
import { useSettingsStore } from '@/features/settings/settings-store';
import { fileUploadModule } from '../lib/file-upload-module';

export function ShareDirectlyRow() {
	const isSignedIn = useIsSignedIn();
	const shareFilesDirectly = useSettingsStore((state) => state.shareFilesDirectly);
	const setShareFilesDirectly = useSettingsStore((state) => state.setShareFilesDirectly);
	if (!isSignedIn || !fileUploadModule) return null;

	return (
		<SettingsSwitchRow
			icon={Wifi}
			label="Share directly on same network"
			value={shareFilesDirectly}
			onValueChange={setShareFilesDirectly}
		/>
	);
}
