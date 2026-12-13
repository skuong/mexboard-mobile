import { Lock } from 'lucide-react-native';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { Button } from '@/components/button';
import { useThemeColors } from '@/theme/use-theme-colors';
import { formatMinutesAndSeconds, useSecondsLeft } from '../hooks/use-seconds-left';
import { useSessionToken } from '../hooks/use-session-token';
import { useSyncKeyRequest } from '../hooks/use-sync-key-request';
import { confirmEncryptionChange } from '../lib/confirm-encryption-change';
import { resetSyncKey } from '../lib/manage-sync-encryption';
import { PairingCode } from './pairing-code';

/** This phone has no key yet: it shows a code to approve on another device. */
export function WaitingForApproval() {
	const colors = useThemeColors();
	const sessionToken = useSessionToken();
	const { request, problem, askAgain } = useSyncKeyRequest();
	const secondsLeft = useSecondsLeft(request?.expiresAt ?? null);

	const confirmReset = () =>
		confirmEncryptionChange(
			'Reset encryption?',
			"Your other devices will need this phone's approval, and clips sent before the reset can't be opened.",
			'Reset',
			async () => {
				if (sessionToken) await resetSyncKey(sessionToken);
			},
		);

	return (
		<View className="items-center gap-5 pt-6">
			<View className="size-16 items-center justify-center rounded-2xl bg-surface-strong">
				<Lock size={28} strokeWidth={1.8} color={colors.foreground} />
			</View>
			<Text className="text-[22px] font-semibold text-foreground">Approve this phone</Text>
			<Text className="text-center text-[15px] leading-[22px] text-muted">
				Your clips are end-to-end encrypted. Open Mexboard on your computer and approve this phone
				when it shows this code.
			</Text>
			{request && <PairingCode code={request.pairingCode} />}
			{request && !problem && (
				<View className="flex-row items-center gap-2">
					<ActivityIndicator size="small" color={colors.muted} />
					<Text className="text-[14px] text-muted">
						Waiting for approval, {formatMinutesAndSeconds(secondsLeft)} left
					</Text>
				</View>
			)}
			{problem && (
				<View className="items-center gap-3">
					<Text className="text-[14px] text-muted">{problem}</Text>
					<Button label="Ask again" size="sm" variant="secondary" onPress={askAgain} />
				</View>
			)}
			<View className="mt-6 items-center">
				<Text className="text-[13px] text-muted">No other devices?</Text>
				<Pressable onPress={confirmReset} accessibilityRole="button" className="py-1">
					<Text className="text-[14px] font-semibold text-red-500">Reset encryption</Text>
				</Pressable>
				<Text className="text-[13px] text-muted">Clips sent before the reset can't be opened.</Text>
			</View>
		</View>
	);
}
