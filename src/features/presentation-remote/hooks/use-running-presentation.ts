import { useEffect, useState } from 'react';
import { isStillRunning } from '../lib/presentation-freshness';
import { type RunningPresentation, useRemoteStore } from '../remote-store';

/** How often the screen checks the clock, for the timer and for a presentation that went quiet. */
const TICK_MS = 1_000;

/** The presentation running on one of the user's desktops, or null, and the time it was checked. */
export function useRunningPresentation(): {
	presentation: RunningPresentation | null;
	now: number;
} {
	const presentation = useRemoteStore((state) => state.presentation);
	const [now, setNow] = useState(Date.now);

	useEffect(() => {
		setNow(Date.now());
		if (!presentation) return;
		const ticker = setInterval(() => setNow(Date.now()), TICK_MS);
		return () => clearInterval(ticker);
	}, [presentation]);

	return { presentation: isStillRunning(presentation, now) ? presentation : null, now };
}
