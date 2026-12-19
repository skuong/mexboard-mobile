import { Pointer } from 'lucide-react-native';
import { useState } from 'react';
import { type GestureResponderEvent, type LayoutRectangle, Text, View } from 'react-native';
import { useThemeColors } from '@/theme/use-theme-colors';
import { sendLaserOff, sendLaserPoint } from '../lib/remote-commands';

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/**
 * A pad that stands for the slide: holding a finger on it shows the laser at
 * the same spot on the slide, and lifting it hides the laser.
 */
export function LaserTouchpad() {
	const colors = useThemeColors();
	const [size, setSize] = useState<LayoutRectangle | null>(null);
	const [isPointing, setIsPointing] = useState(false);

	const point = (event: GestureResponderEvent) => {
		if (!size) return;
		const { locationX, locationY } = event.nativeEvent;
		sendLaserPoint({ x: clamp(locationX / size.width), y: clamp(locationY / size.height) });
	};
	const lift = () => {
		setIsPointing(false);
		sendLaserOff();
	};

	return (
		<View
			onLayout={(event) => setSize(event.nativeEvent.layout)}
			onStartShouldSetResponder={() => true}
			onMoveShouldSetResponder={() => true}
			onResponderGrant={(event) => {
				setIsPointing(true);
				point(event);
			}}
			onResponderMove={point}
			onResponderRelease={lift}
			onResponderTerminate={lift}
			accessibilityLabel="Laser pointer pad. Hold and move to point on the slide."
			className={`aspect-video items-center justify-center gap-2 rounded-2xl border border-dashed ${
				isPointing ? 'border-red-500 bg-red-500/10' : 'border-border-strong bg-surface'
			}`}
		>
			<Pointer size={22} color={isPointing ? '#ef4444' : colors.muted} pointerEvents="none" />
			<Text pointerEvents="none" className="text-[14px] text-muted">
				{isPointing ? 'Pointing with the laser' : 'Hold and move here to point with the laser'}
			</Text>
		</View>
	);
}
