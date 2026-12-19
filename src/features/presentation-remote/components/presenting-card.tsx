import { router } from 'expo-router';
import { Presentation } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { Button } from '@/components/button';
import { useDeviceName } from '@/features/devices/hooks/use-device-name';
import { useThemeColors } from '@/theme/use-theme-colors';
import { useRunningPresentation } from '../hooks/use-running-presentation';

/** Shown on the Clips tab while one of the user's desktops presents, to open the remote. */
export function PresentingCard() {
	const colors = useThemeColors();
	const { presentation } = useRunningPresentation();
	const deviceName = useDeviceName(presentation?.deviceId ?? null);
	if (!presentation) return null;

	return (
		<View className="mb-3 flex-row items-center gap-3 rounded-2xl border border-border bg-surface p-3.5">
			<Presentation size={20} color={colors.foreground} />
			<View className="min-w-0 flex-1">
				<Text numberOfLines={1} className="text-[15px] font-semibold text-foreground">
					{presentation.state.title}
				</Text>
				<Text numberOfLines={1} className="text-[13px] text-muted">
					Presenting on {deviceName}
				</Text>
			</View>
			<Button label="Open remote" size="sm" onPress={() => router.push('/remote')} />
		</View>
	);
}
