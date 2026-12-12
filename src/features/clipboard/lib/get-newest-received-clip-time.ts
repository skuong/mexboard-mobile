import type { Clip } from '@/features/clipboard/clip';

/**
 * When the newest clip from another device arrived, by the server's clock, or 0 if none.
 * Used to ask the server only for clips this phone hasn't seen.
 */
export function getNewestReceivedClipTime(clips: Clip[]): number {
	return clips
		.filter((clip) => clip.direction === 'received')
		.reduce((newest, clip) => Math.max(newest, clip.createdAt), 0);
}
