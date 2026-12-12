import type { ServerMessage, SyncedClip } from '@/features/sync/lib/sync-protocol';

function isSyncedClip(value: unknown): value is SyncedClip {
	if (typeof value !== 'object' || value === null) return false;
	const clip = value as Record<string, unknown>;
	return (
		typeof clip.id === 'string' &&
		typeof clip.content === 'string' &&
		typeof clip.fromDeviceId === 'string' &&
		typeof clip.createdAt === 'number'
	);
}

/** Returns the message, or null for anything this version of the app doesn't understand. */
export function parseServerMessage(frame: string): ServerMessage | null {
	let message: Record<string, unknown>;
	try {
		message = JSON.parse(frame);
	} catch {
		return null;
	}

	if (message.type === 'clip' && isSyncedClip(message.clip)) {
		return { v: 1, type: 'clip', clip: message.clip };
	}
	if (message.type === 'backlog' && Array.isArray(message.clips)) {
		return { v: 1, type: 'backlog', clips: message.clips.filter(isSyncedClip) };
	}
	return null;
}
