import { GripHorizontal, Pointer } from 'lucide-react-native';
import { useRef } from 'react';
import { type GestureResponderEvent, Text, View } from 'react-native';
import { useThemeColors } from '@/theme/use-theme-colors';
import type { LaserPadPlace } from '../lib/laser-pad-place';

type LaserPadGripProps = {
	place: LaserPadPlace;
	isDragging: boolean;
	onDragStart: () => void;
	/** How far the finger has moved down from where it started, in points. */
	onDragMove: (dragY: number) => void;
	onDragEnd: (dragY: number) => void;
	/** Moves the pad at once, for screen readers, which can't drag. */
	onMove: () => void;
};

/**
 * The row above the laser pad with the grip that moves it. It sits outside
 * the pad, so taking hold of it never shows the laser.
 */
export function LaserPadGrip({
	place,
	isDragging,
	onDragStart,
	onDragMove,
	onDragEnd,
	onMove,
}: LaserPadGripProps) {
	const colors = useThemeColors();
	const startY = useRef(0);
	const dragY = (event: GestureResponderEvent) => event.nativeEvent.pageY - startY.current;
	const moveLabel = place === 'above' ? 'Move below Back and Next' : 'Move above Back and Next';

	return (
		<View className="h-8 flex-row items-center gap-2 pl-1.5">
			<Pointer size={16} color={colors.muted} />
			<Text className="text-[14px] font-semibold text-foreground">Laser</Text>
			<Text className="text-[13px] text-muted">Drag to move</Text>
			<View
				accessible
				onStartShouldSetResponder={() => true}
				onResponderTerminationRequest={() => false}
				onResponderGrant={(event) => {
					startY.current = event.nativeEvent.pageY;
					onDragStart();
				}}
				onResponderMove={(event) => onDragMove(dragY(event))}
				onResponderRelease={(event) => onDragEnd(dragY(event))}
				onResponderTerminate={() => onDragEnd(0)}
				accessibilityRole="button"
				accessibilityLabel="Laser pad grip"
				accessibilityHint={`Drag to move the laser pad. ${moveLabel}.`}
				accessibilityActions={[{ name: 'activate', label: moveLabel }]}
				onAccessibilityAction={onMove}
				className={`ml-auto h-8 w-11 items-center justify-center rounded-[10px] ${
					isDragging ? 'bg-primary' : 'border border-border bg-surface'
				}`}
			>
				<GripHorizontal size={18} color={isDragging ? colors.background : colors.foreground} />
			</View>
		</View>
	);
}
