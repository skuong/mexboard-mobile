import { useLocalSearchParams } from 'expo-router';
import { Check, Copy } from 'lucide-react-native';
import { ScrollView, Text, View } from 'react-native';
import { Button } from '@/components/button';
import { useClipStore } from '@/features/clipboard/clip-store';
import { ClipDetailActions } from '@/features/clipboard/components/clip-detail-actions';
import { ClipDetailHeader } from '@/features/clipboard/components/clip-detail-header';
import { ClipFacts } from '@/features/clipboard/components/clip-facts';
import { copyClipToSystemClipboard } from '@/features/clipboard/lib/copy-clip-to-system-clipboard';

export default function ClipDetailScreen() {
	const { id } = useLocalSearchParams<{ id: string }>();
	const clip = useClipStore((state) => state.clips.find((candidate) => candidate.id === id));
	const isCopied = useClipStore((state) => state.lastCopiedClipId === id);

	if (!clip) {
		return (
			<View className="flex-1 items-center justify-center bg-surface">
				<Text className="text-muted">This clip was deleted.</Text>
			</View>
		);
	}

	return (
		<ScrollView className="flex-1 bg-surface" contentContainerClassName="px-5 pb-10 pt-6">
			<ClipDetailHeader clip={clip} />

			<View className="rounded-2xl border border-border bg-background p-4">
				<Text selectable className="font-mono text-[13.5px] leading-[22px] text-foreground">
					{clip.content}
				</Text>
			</View>

			<ClipFacts clip={clip} />

			<Button
				label={isCopied ? 'Copied' : 'Copy'}
				icon={isCopied ? Check : Copy}
				onPress={() => copyClipToSystemClipboard(clip)}
			/>
			<ClipDetailActions clip={clip} />
		</ScrollView>
	);
}
