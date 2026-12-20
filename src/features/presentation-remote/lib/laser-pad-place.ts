/** Where the laser pad sits on the remote: above Back and Next, or below them. */
export type LaserPadPlace = 'above' | 'below';

/** How far the grip must be dragged, in points, before the pad changes places. */
export const PAD_MOVE_DISTANCE = 48;

/**
 * Where the pad goes when the grip is let go after moving `dragY` points
 * (down is positive). Only a drag past the buttons' side counts, so a small
 * slip of the finger leaves the pad where it was.
 */
export function placeAfterDrag(place: LaserPadPlace, dragY: number): LaserPadPlace {
	if (place === 'above' && dragY >= PAD_MOVE_DISTANCE) return 'below';
	if (place === 'below' && dragY <= -PAD_MOVE_DISTANCE) return 'above';
	return place;
}

export function otherPlace(place: LaserPadPlace): LaserPadPlace {
	return place === 'above' ? 'below' : 'above';
}
