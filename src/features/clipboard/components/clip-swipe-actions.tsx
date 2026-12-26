import { type LucideIcon, Trash2 } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import Animated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';
import type { Clip } from '@/features/clipboard/clip';
import { PinIcon } from '@/features/clipboard/components/pin-icon';
import { useClipRowActions } from '@/features/clipboard/hooks/use-clip-row-actions';

type SwipeActionButtonProps = {
	icon: LucideIcon;
	isIconFilled?: boolean;
	label: string;
	backgroundClassName: string;
	onPress: () => void;
};

function SwipeActionButton({
	icon: Icon,
	isIconFilled = false,
	label,
	backgroundClassName,
	onPress,
}: SwipeActionButtonProps) {
	return (
		<Pressable
			onPress={onPress}
			accessibilityRole="button"
			className={`w-19 items-center justify-center gap-1 ${backgroundClassName}`}
		>
			<Icon size={18} strokeWidth={2} color="#ffffff" fill={isIconFilled ? '#ffffff' : 'none'} />
			<Text className="text-[13px] font-semibold text-white">{label}</Text>
		</Pressable>
	);
}

type ClipSwipeActionsProps = {
	clip: Clip;
	/** 0 while the row is closed, 1 once it's open. */
	openProgress: SharedValue<number>;
	/** Slides the row back over the buttons. */
	closeRow: () => void;
};

/** The Pin and Delete buttons a clip row uncovers when swiped to the left. */
export function ClipSwipeActions({ clip, openProgress, closeRow }: ClipSwipeActionsProps) {
	const { togglePin, deleteWithUndo } = useClipRowActions(clip);
	// Hidden while closed, or the red shows through the row's rounded corners.
	const hiddenWhileClosed = useAnimatedStyle(() => ({ opacity: openProgress.value > 0 ? 1 : 0 }));

	// Screen readers reach Pin and Delete as actions on the row itself (see ClipRow).
	return (
		<Animated.View
			style={hiddenWhileClosed}
			accessibilityElementsHidden
			importantForAccessibility="no-hide-descendants"
		>
			<View className="ml-2 flex-1 flex-row overflow-hidden rounded-2xl">
				<SwipeActionButton
					icon={PinIcon}
					isIconFilled={clip.isPinned}
					label={clip.isPinned ? 'Unpin' : 'Pin'}
					backgroundClassName="bg-pin active:opacity-80"
					onPress={() => {
						closeRow();
						togglePin();
					}}
				/>
				<SwipeActionButton
					icon={Trash2}
					label="Delete"
					backgroundClassName="bg-danger active:opacity-80"
					onPress={deleteWithUndo}
				/>
			</View>
		</Animated.View>
	);
}
