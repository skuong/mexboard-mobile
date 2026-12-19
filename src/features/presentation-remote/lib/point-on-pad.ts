/** Where the laser pad sits on the screen, in the same units as a touch's pageX and pageY. */
export type PadFrame = { x: number; y: number; width: number; height: number };

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/**
 * Where a touch is on the pad, from 0 to 1 across and down, kept on the pad
 * when the finger slides past its edge. Worked out from the touch's place on
 * the screen, which stays steady, unlike its place within whatever view is
 * under the finger.
 */
export function pointOnPad(touch: { pageX: number; pageY: number }, pad: PadFrame) {
	return {
		x: clamp((touch.pageX - pad.x) / pad.width),
		y: clamp((touch.pageY - pad.y) / pad.height),
	};
}
