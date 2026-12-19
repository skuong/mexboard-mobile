import { onRelayMessage } from '@/features/relay/lib/receive-relay';
import { useRemoteStore } from '../remote-store';
import { parseDesktopMessage } from './remote-messages';

/** Keeps the remote store up to date with what presenting desktops send. Returns a function that stops. */
export function listenForPresentations() {
	return onRelayMessage(({ fromDeviceId, body }) => {
		const message = parseDesktopMessage(body);
		if (!message) return;
		const store = useRemoteStore.getState();
		if (message.kind === 'presentation-ended') return store.endSession(message.sessionId);
		store.showState(fromDeviceId, message, Date.now());
	});
}
