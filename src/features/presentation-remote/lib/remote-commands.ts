import { sendRelayMessage } from '@/features/relay/lib/send-relay';
import { useRemoteStore } from '../remote-store';
import type { PhoneMessage, RemoteCommand } from './remote-messages';

/**
 * The laser follows the finger at about 25 updates a second, which the sync
 * server copes with; the desktop glides the dot between them.
 */
const LASER_INTERVAL_MS = 40;
let lastLaserSentAt = 0;
let pendingLaserPoint: { x: number; y: number } | null = null;
let pendingLaserTimer: ReturnType<typeof setTimeout> | undefined;

/** Sends to the desktop that is presenting. Returns false when nothing could be sent. */
function sendToPresenter(build: (sessionId: string) => PhoneMessage): boolean {
	const presentation = useRemoteStore.getState().presentation;
	if (!presentation) return false;
	return sendRelayMessage(build(presentation.state.sessionId), [presentation.deviceId]);
}

export function sendRemoteCommand(command: RemoteCommand): boolean {
	return sendToPresenter((sessionId) => ({ kind: 'presentation-command', sessionId, command }));
}

function sendLaserNow(point: { x: number; y: number } | null) {
	lastLaserSentAt = Date.now();
	sendToPresenter((sessionId) => ({ kind: 'presentation-laser', sessionId, point }));
}

/**
 * Moves the laser to a point on the slide, from 0 to 1 each way. Moves that
 * come too fast wait for the next turn, and only the newest of them is sent,
 * so the dot always ends where the finger stopped.
 */
export function sendLaserPoint(point: { x: number; y: number }) {
	const wait = LASER_INTERVAL_MS - (Date.now() - lastLaserSentAt);
	if (wait <= 0) return sendLaserNow(point);
	pendingLaserPoint = point;
	pendingLaserTimer ??= setTimeout(() => {
		pendingLaserTimer = undefined;
		if (pendingLaserPoint) sendLaserNow(pendingLaserPoint);
		pendingLaserPoint = null;
	}, wait);
}

/** Turns the laser off when the finger lifts. Always sent, so the laser never stays on. */
export function sendLaserOff() {
	clearTimeout(pendingLaserTimer);
	pendingLaserTimer = undefined;
	pendingLaserPoint = null;
	sendLaserNow(null);
}

/** Asks the user's desktops whether one is presenting; one that is answers with its state. */
export function askForPresentations() {
	sendRelayMessage({ kind: 'presentation-hello' } satisfies PhoneMessage);
}
