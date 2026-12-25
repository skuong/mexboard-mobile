import Constants from 'expo-constants';
import { Info } from 'lucide-react-native';
import { Text } from 'react-native';
import { SettingsRow } from '@/features/settings/components/settings-row';

/** "1.1.0" for a release, or "1.1.0+f30746a" for a build of a later commit (see app.config.ts). */
export function AppVersionRow() {
	return (
		<SettingsRow
			icon={Info}
			label="Version"
			accessory={
				<Text selectable className="text-[15px] text-muted">
					{Constants.expoConfig?.version}
				</Text>
			}
		/>
	);
}
