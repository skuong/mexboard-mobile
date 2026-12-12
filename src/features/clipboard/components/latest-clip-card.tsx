import { router } from 'expo-router';
import { Check, Copy, Share as ShareIcon } from 'lucide-react-native';
import { Pressable, Share, Text, View } from 'react-native';
import { Button } from '@/components/button';
import { IconButton } from '@/components/icon-button';
import type { Clip } from '@/features/clipboard/clip';
import { useClipStore } from '@/features/clipboard/clip-store';
import { ClipContentText } from '@/features/clipboard/components/clip-content-text';
import { ClipKindIcon } from '@/features/clipboard/components/clip-kind-icon';
import { useClipSourceLabel } from '@/features/clipboard/hooks/use-clip-source-label';
import { copyClipToSystemClipboard } from '@/features/clipboard/lib/copy-clip-to-system-clipboard';
import { formatRelativeTime } from '@/features/clipboard/lib/format-relative-time';

/** The newest clip, outlined, with a large Copy button that turns into "Copied". */
export function LatestClipCard({ clip }: { clip: Clip }) {
	const isCopied = useClipStore((state) => state.lastCopiedClipId === clip.id);
	const sourceLabel = useClipSourceLabel(clip);

	return (
		<Pressable
			onPress={() => router.push(`/clip/${clip.id}`)}
			accessibilityHint="Opens the full clip"
			className="rounded-2xl border border-foreground bg-background p-4"
		>
			<View className="flex-row items-center gap-2">
				<ClipKindIcon clip={clip} size="small" />
				<Text className="text-[13px] font-semibold text-foreground">Latest</Text>
				<Text className="text-[13px] text-muted">· {sourceLabel}</Text>
				<Text className="ml-auto text-[13px] font-semibold text-foreground">
					{formatRelativeTime(clip.createdAt)}
				</Text>
			</View>

			<ClipContentText clip={clip} numberOfLines={6} className="mb-3.5 mt-2.5" />

			<View className="flex-row gap-2">
				<Button
					label={isCopied ? 'Copied' : 'Copy'}
					icon={isCopied ? Check : Copy}
					variant={isCopied ? 'secondary' : 'primary'}
					onPress={() => copyClipToSystemClipboard(clip)}
					className="flex-1"
				/>
				<IconButton
					icon={ShareIcon}
					accessibilityLabel="Share clip"
					onPress={() => Share.share({ message: clip.content })}
				/>
			</View>
		</Pressable>
	);
}
