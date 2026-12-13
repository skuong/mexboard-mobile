import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { Button } from '@/components/button';
import { ApproveDeviceSheet } from '@/features/sync-encryption/components/approve-device-sheet';
import { useKeyRequestPromptStore } from '@/features/sync-encryption/key-request-prompt-store';

/** A sheet for the oldest waiting key request. Closing it leaves the request open until it expires. */
export default function ApproveDeviceScreen() {
	const prompt = useKeyRequestPromptStore((state) => state.prompts[0]);

	return (
		<View className="flex-1 bg-surface px-5 pb-10 pt-8">
			{prompt ? (
				<ApproveDeviceSheet key={prompt.id} prompt={prompt} />
			) : (
				<View className="gap-4">
					<Text className="text-[15px] text-muted">That request was answered or has expired.</Text>
					<Button label="Close" variant="secondary" onPress={router.back} />
				</View>
			)}
		</View>
	);
}
