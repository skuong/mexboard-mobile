import { useRouter } from 'expo-router';
import { KeyRound } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { Button } from '@/components/button';
import { useSecondsLeft } from '@/features/sync-encryption/hooks/use-seconds-left';
import type { KeyRequestPrompt } from '@/features/sync-encryption/lib/answer-key-requests';
import { DeviceTile } from './device-tile';

/** A new device asking for the sync key, with a button to the approval sheet. */
export function KeyRequestRow({ prompt }: { prompt: KeyRequestPrompt }) {
	const router = useRouter();
	const minutesLeft = Math.ceil(useSecondsLeft(prompt.expiresAt) / 60);

	return (
		<View className="flex-row items-center gap-3 px-3.5 py-3">
			<DeviceTile icon={KeyRound} />
			<View className="min-w-0 flex-1">
				<Text numberOfLines={1} className="text-[15px] font-medium text-foreground">
					{prompt.deviceName}
				</Text>
				<Text className="mt-1 text-[13px] text-muted">Wants the key · {minutesLeft} min left</Text>
			</View>
			<Button label="Review" size="sm" onPress={() => router.push('/approve-device')} />
		</View>
	);
}
