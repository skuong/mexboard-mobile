import { router } from 'expo-router';
import {
	ArrowUp,
	ExternalLink,
	type LucideIcon,
	Share as ShareIcon,
	Trash2,
} from 'lucide-react-native';
import { Alert, Linking, Pressable, Share, Text, View } from 'react-native';
import type { Clip } from '@/features/clipboard/clip';
import { useClipStore } from '@/features/clipboard/clip-store';
import { useThemeColors } from '@/theme/use-theme-colors';

type ActionTileProps = { icon: LucideIcon; label: string; onPress: () => void };

function ActionTile({ icon: Icon, label, onPress }: ActionTileProps) {
	const colors = useThemeColors();

	return (
		<Pressable
			onPress={onPress}
			accessibilityRole="button"
			className="h-17 flex-1 items-center justify-center gap-1.5 rounded-2xl border border-border active:bg-surface-strong"
		>
			<Icon size={18} strokeWidth={1.8} color={colors.foreground} />
			<Text className="text-xs text-muted">{label}</Text>
		</Pressable>
	);
}

function confirmDelete(clip: Clip) {
	Alert.alert('Delete this clip?', 'It will be removed from this phone only.', [
		{ text: 'Cancel', style: 'cancel' },
		{
			text: 'Delete',
			style: 'destructive',
			onPress: async () => {
				router.back();
				await useClipStore.getState().removeClip(clip.id);
			},
		},
	]);
}

/** Send is for clips that are only on this phone; the others were already sent or received. */
export function ClipDetailActions({ clip }: { clip: Clip }) {
	return (
		<View className="mt-2.5 flex-row gap-2">
			{clip.direction === 'saved' && (
				<ActionTile
					icon={ArrowUp}
					label="Send"
					onPress={() => router.replace({ pathname: '/send', params: { text: clip.content } })}
				/>
			)}
			<ActionTile
				icon={ShareIcon}
				label="Share"
				onPress={() => Share.share({ message: clip.content })}
			/>
			{clip.kind === 'link' && (
				<ActionTile
					icon={ExternalLink}
					label="Open"
					onPress={() => Linking.openURL(clip.content.trim())}
				/>
			)}
			<ActionTile icon={Trash2} label="Delete" onPress={() => confirmDelete(clip)} />
		</View>
	);
}
