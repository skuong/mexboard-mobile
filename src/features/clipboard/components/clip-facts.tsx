import { Text, View } from 'react-native';
import type { Clip } from '@/features/clipboard/clip';
import { getClipKindLabel, getClipSizeLabel } from '@/features/clipboard/lib/describe-clip';

function Fact({ label, value }: { label: string; value: string }) {
	return (
		<View className="flex-1 rounded-xl border border-border px-3 py-2.5">
			<Text className="mb-0.5 text-[11.5px] text-muted">{label}</Text>
			<Text className="text-sm font-medium text-foreground">{value}</Text>
		</View>
	);
}

export function ClipFacts({ clip }: { clip: Clip }) {
	return (
		<View className="my-3.5 flex-row gap-2">
			<Fact label="Size" value={getClipSizeLabel(clip)} />
			<Fact label="Kind" value={getClipKindLabel(clip)} />
		</View>
	);
}
