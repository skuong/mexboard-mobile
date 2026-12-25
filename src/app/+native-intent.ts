import { readTileLink } from '@/features/send/lib/read-tile-link';
import { useSendLinkStore } from '@/features/send/send-link-store';

/** Expo Router passes every link that opens the app through here first. */
export function redirectSystemPath({ path }: { path: string; initial: boolean }): string {
	const kind = readTileLink(path);
	if (kind) useSendLinkStore.getState().request(kind);
	return path;
}
