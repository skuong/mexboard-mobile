import type { RunningPresentation } from '../remote-store';

/**
 * The desktop sends its state at least every 20 seconds while presenting. A
 * presentation not heard of for longer than this has most likely ended
 * without saying so, such as when the laptop slept.
 */
export const PRESENTATION_TIMEOUT_MS = 60_000;

export function isStillRunning(presentation: RunningPresentation | null, now: number): boolean {
	return presentation !== null && now - presentation.receivedAt <= PRESENTATION_TIMEOUT_MS;
}

/** The presenter's timer now, counting on from when the state arrived unless it is paused. */
export function timerElapsedMs(presentation: RunningPresentation, now: number): number {
	const { elapsedMs, paused } = presentation.state.timer;
	return paused ? elapsedMs : elapsedMs + Math.max(0, now - presentation.receivedAt);
}

/** Minutes and seconds, such as "4:12", like the presenter window. */
export function formatElapsed(elapsed: number): string {
	const totalSeconds = Math.floor(elapsed / 1000);
	const seconds = String(totalSeconds % 60).padStart(2, '0');
	return `${Math.floor(totalSeconds / 60)}:${seconds}`;
}
