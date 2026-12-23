import { useEffect, useRef } from 'react';
import ReanimatedSwipeable, {
	type SwipeableMethods,
} from 'react-native-gesture-handler/ReanimatedSwipeable';
import type { Clip } from '@/features/clipboard/clip';
import { ClipRow } from '@/features/clipboard/components/clip-row';
import { ClipSwipeActions } from '@/features/clipboard/components/clip-swipe-actions';
import { forgetClosedRow, rememberOpenedRow } from '@/features/clipboard/lib/keep-one-row-open';

/** A clip row that slides left to show Pin and Delete. */
export function SwipeableClipRow({ clip }: { clip: Clip }) {
	const swipeableRef = useRef<SwipeableMethods>(null);

	// A row deleted while open unmounts without a close event.
	useEffect(() => {
		const swipeable = swipeableRef.current;
		return () => {
			if (swipeable) forgetClosedRow(swipeable);
		};
	}, []);

	return (
		<ReanimatedSwipeable
			ref={swipeableRef}
			friction={2}
			rightThreshold={40}
			overshootRight={false}
			containerStyle={{ marginBottom: 8 }}
			onSwipeableWillOpen={() => swipeableRef.current && rememberOpenedRow(swipeableRef.current)}
			onSwipeableClose={() => swipeableRef.current && forgetClosedRow(swipeableRef.current)}
			renderRightActions={(progress, _translation, swipeable) => (
				<ClipSwipeActions clip={clip} openProgress={progress} closeRow={swipeable.close} />
			)}
		>
			<ClipRow clip={clip} />
		</ReanimatedSwipeable>
	);
}
