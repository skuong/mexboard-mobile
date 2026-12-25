import { Vibrate } from 'lucide-react-native';
import { SettingsSwitchRow } from '@/features/settings/components/settings-switch-row';
import { useSettingsStore } from '@/features/settings/settings-store';

/** Whether copying a clip gives a tap you can feel. */
export function HapticsSwitchRow() {
	const hapticsEnabled = useSettingsStore((state) => state.hapticsEnabled);
	const setHapticsEnabled = useSettingsStore((state) => state.setHapticsEnabled);

	return (
		<SettingsSwitchRow
			icon={Vibrate}
			label="Haptics"
			value={hapticsEnabled}
			onValueChange={setHapticsEnabled}
		/>
	);
}
