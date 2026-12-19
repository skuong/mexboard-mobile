import { Pointer } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { type GestureResponderEvent, type HostInstance, Text, View } from 'react-native';
import { useThemeColors } from '@/theme/use-theme-colors';
import { type PadFrame, pointOnPad } from '../lib/point-on-pad';
import { sendLaserOff, sendLaserPoint } from '../lib/remote-commands';

/**
 * A pad that stands for the slide: holding a finger on it shows the laser at
 * the same spot on the slide, and lifting it hides the laser. The pad keeps
 * the gesture once it starts, so the screen doesn't scroll under the finger.
 */
export function LaserTouchpad() {
	const colors = useThemeColors();
	const pad = useRef<HostInstance>(null);
	const frame = useRef<PadFrame | null>(null);
	const [isPointing, setIsPointing] = useState(false);

	const point = ({ nativeEvent }: GestureResponderEvent) => {
		if (frame.current) sendLaserPoint(pointOnPad(nativeEvent, frame.current));
	};
	const start = (event: GestureResponderEvent) => {
		setIsPointing(true);
		const touch = { pageX: event.nativeEvent.pageX, pageY: event.nativeEvent.pageY };
		// Measured on each touch, so it is right even after the screen scrolled.
		pad.current?.measure((_x, _y, width, height, pageX, pageY) => {
			frame.current = { x: pageX, y: pageY, width, height };
			sendLaserPoint(pointOnPad(touch, frame.current));
		});
	};
	const lift = () => {
		frame.current = null;
		setIsPointing(false);
		sendLaserOff();
	};

	return (
		<View
			ref={pad}
			onStartShouldSetResponder={() => true}
			onMoveShouldSetResponder={() => true}
			onResponderTerminationRequest={() => false}
			onResponderGrant={start}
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
