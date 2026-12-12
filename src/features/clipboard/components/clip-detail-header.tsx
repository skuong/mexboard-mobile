import { router } from 'expo-router';
import { X } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { IconButton } from '@/components/icon-button';
import type { Clip } from '@/features/clipboard/clip';
import { ClipKindIcon } from '@/features/clipboard/components/clip-kind-icon';
import { useClipSourceLabel } from '@/features/clipboard/hooks/use-clip-source-label';
import { getClipKindLabel } from '@/features/clipboard/lib/describe-clip';
import { formatRelativeTime } from '@/features/clipboard/lib/format-relative-time';

export function ClipDetailHeader({ clip }: { clip: Clip }) {
	const sourceLabel = useClipSourceLabel(clip);

	return (
		<View className="mb-4 flex-row items-center justify-between">
			<View className="flex-row items-center gap-2.5">
				<ClipKindIcon clip={clip} />
				<View>
					<Text className="text-[17px] font-semibold text-foreground">
						{getClipKindLabel(clip)}
					</Text>
					<Text className="text-[13px] text-muted">
						{sourceLabel} · {formatRelativeTime(clip.createdAt)}
					</Text>
				</View>
			</View>
			<IconButton icon={X} shape="circle" accessibilityLabel="Close" onPress={router.back} />
		</View>
	);
}
