import { AppState } from 'react-native';
import { useSyncStore } from '../sync-store';

const MAX_WAIT_MS = 3000;

export function waitForSyncConnection(): Promise<boolean> {
	if (useSyncStore.getState().status === 'live') return Promise.resolve(true);

	return new Promise((resolve) => {
		const finish = (isLive: boolean) => {
			clearTimeout(timeout);
			stopWatchingStatus();
			appStateChanges.remove();
			resolve(isLive);
		};
		const timeout = setTimeout(() => finish(false), MAX_WAIT_MS);
		const stopWatchingStatus = useSyncStore.subscribe(({ status }) => {
			if (status === 'live') finish(true);
		});
		const appStateChanges = AppState.addEventListener('change', (state) => {
			if (state !== 'active') finish(false);
		});
	});
}
