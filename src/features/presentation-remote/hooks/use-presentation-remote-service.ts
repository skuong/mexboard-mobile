import { useEffect } from 'react';
import { useSyncStore } from '@/features/sync/sync-store';
import { listenForPresentations } from '../lib/listen-for-presentations';
import { askForPresentations } from '../lib/remote-commands';

/**
 * Listens for presentations on the user's desktops, and asks for one each
 * time the sync connection comes up, so a presentation that started earlier
 * shows up too.
 */
export function usePresentationRemoteService() {
	const isLive = useSyncStore((state) => state.status === 'live');

	useEffect(() => listenForPresentations(), []);

	useEffect(() => {
		if (isLive) askForPresentations();
	}, [isLive]);
}
