import { Lock } from 'lucide-react-native';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDeviceName } from '@/features/devices/hooks/use-device-name';
import { MovableLaserPad } from '@/features/presentation-remote/components/movable-laser-pad';
import { RemoteControls } from '@/features/presentation-remote/components/remote-controls';
import { RemoteHeader } from '@/features/presentation-remote/components/remote-header';
import { RemoteNotes } from '@/features/presentation-remote/components/remote-notes';
import { RemoteSlideCard } from '@/features/presentation-remote/components/remote-slide-card';
import { useRunningPresentation } from '@/features/presentation-remote/hooks/use-running-presentation';
import {
	formatElapsed,
	timerElapsedMs,
} from '@/features/presentation-remote/lib/presentation-freshness';
import { useRemoteLayoutStore } from '@/features/presentation-remote/remote-layout-store';
import { useThemeColors } from '@/theme/use-theme-colors';

/** The phone as a remote for a presentation on one of the user's desktops. */
export default function RemoteScreen() {
	const colors = useThemeColors();
	const { presentation, now } = useRunningPresentation();
	const deviceName = useDeviceName(presentation?.deviceId ?? null);
	const padPlace = useRemoteLayoutStore((state) => state.laserPadPlace);

	return (
		<SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, backgroundColor: colors.background }}>
			<RemoteHeader
				title={presentation?.state.title ?? 'Presentation remote'}
				subtitle={presentation ? `Remote for ${deviceName}` : 'Nothing is presenting'}
				elapsed={presentation ? formatElapsed(timerElapsedMs(presentation, now)) : null}
			/>
			{presentation ? (
				<>
					<ScrollView contentContainerClassName="gap-3 px-5 pb-4">
						<RemoteSlideCard state={presentation.state} />
						<RemoteNotes notes={presentation.state.notes} />
					</ScrollView>
					<View className="gap-3 px-5 pb-2 pt-2">
						{padPlace === 'above' && <MovableLaserPad />}
						<RemoteControls />
						{padPlace === 'below' && <MovableLaserPad />}
						<View className="flex-row items-center justify-center gap-2">
							<Lock size={14} color={colors.muted} />
							<Text className="text-[13px] text-muted">
								Sent through your encrypted Mexboard sync
							</Text>
						</View>
					</View>
				</>
			) : (
				<View className="flex-1 items-center justify-center gap-2 px-10">
					<Text className="text-center text-[17px] font-semibold text-foreground">
						The presentation has ended
					</Text>
					<Text className="text-center text-[15px] text-muted">
						Press Present in a drawing on your computer, and the remote shows up here.
					</Text>
				</View>
			)}
		</SafeAreaView>
	);
}
