type ClipMessage = { type: 'clip'; content: string };

function isClipMessage(value: unknown): value is ClipMessage {
	if (typeof value !== 'object' || value === null) return false;
	const message = value as Record<string, unknown>;
	return message.type === 'clip' && typeof message.content === 'string';
}

/**
 * Returns the clipboard text carried by a WebSocket message, or null if it carries none.
 *
 * Today the desktop app sends plain text. A JSON envelope ({ type: 'clip', content })
 * is accepted too, so the app keeps working when the server moves to one.
 */
export function readClipTextFromMessage(message: string): string | null {
	if (message.trim() === '') return null;

	if (message.startsWith('{')) {
		try {
			const parsed: unknown = JSON.parse(message);
			if (isClipMessage(parsed)) return parsed.content;
		} catch {
			// Not JSON after all: treat it as plain text below.
		}
	}

	return message;
}
