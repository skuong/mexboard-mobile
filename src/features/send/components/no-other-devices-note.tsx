import { Text, View } from 'react-native';
import { SectionLabel } from '@/components/section-label';
import { useOtherDevices } from '@/features/devices/hooks/use-other-devices';

/** In place of the Send to list for someone who signed up on this phone and has no other device yet. */
export function NoOtherDevicesNote() {
	const { otherDevices, isLoaded } = useOtherDevices();
	if (!isLoaded || otherDevices.length > 0) return null;

	return (
		<View>
			<SectionLabel>Send to</SectionLabel>
			<View className="rounded-2xl border border-dashed border-border-strong p-4">
				<Text className="text-[15px] font-semibold text-foreground">No other devices yet</Text>
				<Text className="mt-1 text-[13px] leading-5 text-muted">
					Sign in to Mexboard on your computer with this account, then send.
				</Text>
			</View>
		</View>
	);
}
