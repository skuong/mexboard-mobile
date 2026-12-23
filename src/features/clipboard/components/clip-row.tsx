import { router } from 'expo-router';
import { Copy } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import type { Clip } from '@/features/clipboard/clip';
import { ClipContentText } from '@/features/clipboard/components/clip-content-text';
import { ClipKindIcon } from '@/features/clipboard/components/clip-kind-icon';
import { useClipRowActions } from '@/features/clipboard/hooks/use-clip-row-actions';
import { useClipSourceLabel } from '@/features/clipboard/hooks/use-clip-source-label';
import { copyClipToSystemClipboard } from '@/features/clipboard/lib/copy-clip-to-system-clipboard';
import { getClipSizeLabel } from '@/features/clipboard/lib/describe-clip';
import { formatRelativeTime } from '@/features/clipboard/lib/format-relative-time';
import { useThemeColors } from '@/theme/use-theme-colors';

/**
 * Tap copies the clip; long-press opens it in full. Screen readers get Pin and Delete as
 * actions, since they can't swipe the row.
 */
export function ClipRow({ clip }: { clip: Clip }) {
	const colors = useThemeColors();
	const sourceLabel = useClipSourceLabel(clip);
	const { togglePin, deleteWithUndo } = useClipRowActions(clip);

	return (
		<Pressable
			onPress={() => copyClipToSystemClipboard(clip)}
			onLongPress={() => router.push(`/clip/${clip.id}`)}
			accessibilityRole="button"
			accessibilityHint="Copies the clip. Long-press to open it."
			accessibilityActions={[
				{ name: 'togglePin', label: clip.isPinned ? 'Unpin' : 'Pin' },
				{ name: 'delete', label: 'Delete' },
			]}
			onAccessibilityAction={({ nativeEvent }) => {
				if (nativeEvent.actionName === 'togglePin') togglePin();
				if (nativeEvent.actionName === 'delete') deleteWithUndo();
			}}
			className="flex-row items-start gap-3 rounded-2xl border border-border bg-surface p-3.5 active:bg-surface-strong"
		>
			<ClipKindIcon clip={clip} />
			<View className="min-w-0 flex-1">
				<ClipContentText clip={clip} numberOfLines={1} />
				<View className="mt-1.5 flex-row gap-2.5">
					<Text className="text-[12.5px] text-muted">{sourceLabel}</Text>
					<Text className="text-[12.5px] text-muted">{getClipSizeLabel(clip)}</Text>
					<Text className="ml-auto text-[12.5px] text-muted">
						{formatRelativeTime(clip.createdAt)}
					</Text>
				</View>
			</View>
			<View className="pt-1.5">
				<Copy size={16} strokeWidth={1.8} color={colors.muted} />
			</View>
		</Pressable>
	);
}
