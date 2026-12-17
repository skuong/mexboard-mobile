import { useRouter } from 'expo-router';
import { ChevronRight, ShieldCheck, ShieldOff } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { useSyncEncryptionStatus } from '@/features/sync-encryption/hooks/use-sync-encryption-status';
import { useThemeColors } from '@/theme/use-theme-colors';
import type { UserDevice } from '../devices-query';
import { DeviceTile } from './device-tile';

function describeKeyHolders(devices: Pick<UserDevice, 'syncKeyState'>[]): string {
	const holderCount = devices.filter((device) => device.syncKeyState === 'current').length;
	const verb = holderCount === 1 ? 'has' : 'have';
	return `${holderCount} of ${devices.length} devices ${verb} the key`;
}

/** Whether encryption is on and how many devices can read clips. Opens the encryption screen. */
export function EncryptionSummaryCard({
	devices,
}: {
	devices: Pick<UserDevice, 'syncKeyState'>[];
}) {
	const router = useRouter();
	const colors = useThemeColors();
	const status = useSyncEncryptionStatus();
	const isOff = status.state === 'off';

	const title = isOff ? 'End-to-end encryption is off' : 'End-to-end encryption is on';
	const detail = isOff ? 'The Mexboard server can read new clips' : describeKeyHolders(devices);

	return (
		<Pressable
			onPress={() => router.push('/encryption')}
			accessibilityRole="button"
			className="flex-row items-center gap-3 rounded-2xl border border-border bg-surface p-3.5 active:bg-surface-strong"
		>
			<DeviceTile icon={isOff ? ShieldOff : ShieldCheck} />
			<View className="min-w-0 flex-1">
				{status.state === 'unknown' ? (
					<Text className="text-[15px] text-muted">Checking encryption…</Text>
				) : (
					<>
						<Text className="text-[15px] font-semibold text-foreground">{title}</Text>
						<Text className="mt-0.5 text-[13px] text-muted">{detail}</Text>
					</>
				)}
			</View>
			<ChevronRight size={18} strokeWidth={1.8} color={colors.subtle} />
		</Pressable>
	);
}
