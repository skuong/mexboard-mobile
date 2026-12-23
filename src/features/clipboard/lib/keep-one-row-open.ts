import type { SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';

let openRow: SwipeableMethods | null = null;

/** Closes the row that was open before, so only one row shows its actions at a time. */
export function rememberOpenedRow(row: SwipeableMethods) {
	if (openRow && openRow !== row) openRow.close();
	openRow = row;
}

export function forgetClosedRow(row: SwipeableMethods) {
	if (openRow === row) openRow = null;
}
