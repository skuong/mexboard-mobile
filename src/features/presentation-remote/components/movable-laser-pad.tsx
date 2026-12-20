import * as Haptics from 'expo-haptics';
import { useRef, useState } from 'react';
import { Animated, LayoutAnimation } from 'react-native';
import { useSettingsStore } from '@/features/settings/settings-store';
import { otherPlace, placeAfterDrag } from '../lib/laser-pad-place';
import { useRemoteLayoutStore } from '../remote-layout-store';
import { LaserPadGrip } from './laser-pad-grip';
import { LaserTouchpad } from './laser-touchpad';

/** Animates the swap, so Back and Next slide while the pad settles into its new place. */
const SWAP_ANIMATION = LayoutAnimation.create(220, 'easeInEaseOut', 'opacity');

/**
 * The laser pad with its grip. Dragging the grip lifts the pad and follows the
 * finger; letting go past the buttons moves the pad to their other side.
 */
export function MovableLaserPad() {
	const place = useRemoteLayoutStore((state) => state.laserPadPlace);
	const setPlace = useRemoteLayoutStore((state) => state.setLaserPadPlace);
	const offset = useRef(new Animated.Value(0)).current;
	const [isDragging, setIsDragging] = useState(false);

	const moveTo = (next: typeof place) => {
		LayoutAnimation.configureNext(SWAP_ANIMATION);
		setPlace(next);
		if (useSettingsStore.getState().hapticsEnabled) {
			Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
		}
	};
	const endDrag = (dragY: number) => {
		setIsDragging(false);
		offset.setValue(0);
		const next = placeAfterDrag(place, dragY);
		if (next !== place) moveTo(next);
	};

	return (
		<Animated.View
			className={`gap-1.5 ${isDragging ? '-m-2 rounded-[18px] border-2 border-foreground bg-background p-1.5' : ''}`}
			style={[
				{ transform: [{ translateY: offset }], zIndex: isDragging ? 10 : 0 },
				isDragging && {
					elevation: 12,
					shadowOpacity: 0.28,
					shadowRadius: 20,
					shadowOffset: { width: 0, height: 12 },
				},
			]}
		>
			<LaserPadGrip
				place={place}
				isDragging={isDragging}
				onDragStart={() => setIsDragging(true)}
				onDragMove={(dragY) => offset.setValue(dragY)}
				onDragEnd={endDrag}
				onMove={() => moveTo(otherPlace(place))}
			/>
			<LaserTouchpad />
		</Animated.View>
	);
}
