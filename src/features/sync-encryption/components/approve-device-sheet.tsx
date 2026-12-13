import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { Button } from '@/components/button';
import { formatMinutesAndSeconds, useSecondsLeft } from '../hooks/use-seconds-left';
import { useSessionToken } from '../hooks/use-session-token';
import { useKeyRequestPromptStore } from '../key-request-prompt-store';
import {
	approveKeyRequest,
	denyKeyRequest,
	type KeyRequestPrompt,
} from '../lib/answer-key-requests';
import { PairingCode } from './pairing-code';

/** Asks the user to compare codes, then shares the key with the new device or denies it. */
export function ApproveDeviceSheet({ prompt }: { prompt: KeyRequestPrompt }) {
	const sessionToken = useSessionToken();
	const removePrompt = useKeyRequestPromptStore((state) => state.removePrompt);
	const secondsLeft = useSecondsLeft(prompt.expiresAt);
	const [isWorking, setIsWorking] = useState(false);
	const [problem, setProblem] = useState<string | null>(null);

	const answer = async (approve: boolean) => {
		if (!sessionToken) return;
		setIsWorking(true);
		try {
			if (approve) await approveKeyRequest(sessionToken, prompt.id, prompt.pairingCode);
			else await denyKeyRequest(sessionToken, prompt.id);
			removePrompt(prompt.id);
			router.back();
		} catch (error) {
			setProblem(error instanceof Error ? error.message : 'Something went wrong. Try again.');
		} finally {
			setIsWorking(false);
		}
	};

	return (
		<View className="gap-5">
			<View>
				<Text className="text-[22px] font-semibold text-foreground">
					Approve {prompt.deviceName}?
				</Text>
				<Text className="mt-2 text-[15px] leading-[22px] text-muted">
					It's asking for the key to read your clips. Approve only if {prompt.deviceName} shows the
					same code right now.
				</Text>
			</View>
			<PairingCode code={prompt.pairingCode} />
			<Text className="text-center text-[13px] text-muted">
				{secondsLeft > 0
					? `Open for ${formatMinutesAndSeconds(secondsLeft)} more`
					: 'This request has expired'}
			</Text>
			{problem && <Text className="text-[14px] text-red-500">{problem}</Text>}
			<View className="gap-2.5">
				<Button
					label="Codes match, approve"
					onPress={() => void answer(true)}
					isLoading={isWorking}
					disabled={secondsLeft === 0}
				/>
				<Button
					label="Deny"
					variant="secondary"
					onPress={() => void answer(false)}
					disabled={isWorking}
				/>
			</View>
		</View>
	);
}
