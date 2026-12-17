import { NativeTabs } from 'expo-router/native-tabs';
import { useThemeColors } from '@/theme/use-theme-colors';

/** The system tab bar on iOS and Android. See app-tabs.web.tsx for web. */
export function AppTabs() {
	const colors = useThemeColors();

	return (
		<NativeTabs
			backgroundColor={colors.background}
			indicatorColor={colors.surfaceStrong}
			iconColor={{ default: colors.subtle, selected: colors.foreground }}
			labelStyle={{ default: { color: colors.subtle }, selected: { color: colors.foreground } }}
		>
			<NativeTabs.Trigger name="index">
				<NativeTabs.Trigger.Label>Inbox</NativeTabs.Trigger.Label>
				<NativeTabs.Trigger.Icon sf="doc.on.clipboard" md="content_paste" />
			</NativeTabs.Trigger>

			<NativeTabs.Trigger name="devices">
				<NativeTabs.Trigger.Label>Devices</NativeTabs.Trigger.Label>
				<NativeTabs.Trigger.Icon sf="laptopcomputer.and.iphone" md="devices" />
			</NativeTabs.Trigger>

			<NativeTabs.Trigger name="settings">
				<NativeTabs.Trigger.Label>Settings</NativeTabs.Trigger.Label>
				<NativeTabs.Trigger.Icon sf="gearshape" md="settings" />
			</NativeTabs.Trigger>
		</NativeTabs>
	);
}
