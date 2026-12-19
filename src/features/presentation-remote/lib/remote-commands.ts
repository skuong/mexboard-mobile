import { sendRelayMessage } from '@/features/relay/lib/send-relay';
import { useRemoteStore } from '../remote-store';
import type { PhoneMessage, RemoteCommand } from './remote-messages';

/** The laser follows the finger at about this many updates a second, which the sync server copes with. */
const LASER_INTERVAL_MS = 50;
let lastLaserSentAt = 0;

/** Sends to the desktop that is presenting. Returns false when nothing could be sent. */
function sendToPresenter(build: (sessionId: string) => PhoneMessage): boolean {
	const presentation = useRemoteStore.getState().presentation;
	if (!presentation) return false;
	return sendRelayMessage(build(presentation.state.sessionId), [presentation.deviceId]);
}

export function sendRemoteCommand(command: RemoteCommand): boolean {
	return sendToPresenter((sessionId) => ({ kind: 'presentation-command', sessionId, command }));
}

/** Moves the laser to a point on the slide, from 0 to 1 each way. Some moves are skipped to keep pace. */
export function sendLaserPoint(point: { x: number; y: number }) {
	const now = Date.now();
	if (now - lastLaserSentAt < LASER_INTERVAL_MS) return;
	lastLaserSentAt = now;
	sendToPresenter((sessionId) => ({ kind: 'presentation-laser', sessionId, point }));
}

/** Turns the laser off when the finger lifts. Always sent, so the laser never stays on. */
export function sendLaserOff() {
	lastLaserSentAt = 0;
	sendToPresenter((sessionId) => ({ kind: 'presentation-laser', sessionId, point: null }));
}

/** Asks the user's desktops whether one is presenting; one that is answers with its state. */
export function askForPresentations() {
	sendRelayMessage({ kind: 'presentation-hello' } satisfies PhoneMessage);
}
