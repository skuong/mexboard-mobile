import type { KeyRequest, ServerMessage, SyncedClip } from '@/features/sync/lib/sync-protocol';
import { parseFileMessage } from './parse-file-messages';

function isSyncedClip(value: unknown): value is SyncedClip {
	if (typeof value !== 'object' || value === null) return false;
	const clip = value as Record<string, unknown>;
	return (
		typeof clip.id === 'string' &&
		typeof clip.content === 'string' &&
		(clip.encrypted === undefined || typeof clip.encrypted === 'boolean') &&
		typeof clip.fromDeviceId === 'string' &&
		typeof clip.createdAt === 'number'
	);
}

function isKeyRequest(value: unknown): value is KeyRequest {
	if (typeof value !== 'object' || value === null) return false;
	const request = value as Record<string, unknown>;
	return (
		typeof request.id === 'string' &&
		typeof request.deviceName === 'string' &&
		typeof request.publicKey === 'string' &&
		typeof request.expiresAt === 'number'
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
		return {
			v: 1,
			type: 'clip',
			clip: { ...message.clip, encrypted: message.clip.encrypted === true },
		};
	}
	if (
		message.type === 'encryption' &&
		(message.keyId === null || typeof message.keyId === 'string')
	) {
		return { v: 1, type: 'encryption', keyId: message.keyId };
	}
	if (message.type === 'clip-rejected' && typeof message.reason === 'string') {
		return { v: 1, type: 'clip-rejected', reason: message.reason };
	}
	if (message.type === 'key-request' && isKeyRequest(message.request)) {
		return { v: 1, type: 'key-request', request: message.request };
	}
	if (
		message.type === 'relay' &&
		typeof message.fromDeviceId === 'string' &&
		typeof message.payload === 'string'
	) {
		return { v: 1, type: 'relay', fromDeviceId: message.fromDeviceId, payload: message.payload };
	}
	if (message.type === 'key-request-closed' && typeof message.id === 'string') {
		return { v: 1, type: 'key-request-closed', id: message.id };
	}
	if (message.type === 'device-removed') return { v: 1, type: 'device-removed' };
	return parseFileMessage(message);
}
