const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const VALUES = new Map([...ALPHABET].map((character, index) => [character, index]));

/** Unpadded base64url, the text form every encrypted value uses on the wire. */
export function encodeBase64Url(bytes: Uint8Array): string {
	let text = '';
	for (let i = 0; i < bytes.length; i += 3) {
		const chunk = (bytes[i] << 16) | ((bytes[i + 1] ?? 0) << 8) | (bytes[i + 2] ?? 0);
		const characters = Math.min(4, Math.ceil(((bytes.length - i) * 8) / 6));
		for (let j = 0; j < characters; j++) {
			text += ALPHABET[(chunk >> (18 - 6 * j)) & 63];
		}
	}
	return text;
}

/** Returns null when the text isn't unpadded base64url. */
export function decodeBase64Url(text: string): Uint8Array | null {
	if (text.length % 4 === 1) return null;
	const bytes = new Uint8Array(Math.floor((text.length * 6) / 8));
	let buffer = 0;
	let bits = 0;
	let index = 0;
	for (const character of text) {
		const value = VALUES.get(character);
		if (value === undefined) return null;
		buffer = (buffer << 6) | value;
		bits += 6;
		if (bits >= 8) {
			bits -= 8;
			bytes[index++] = (buffer >> bits) & 255;
		}
	}
	return bytes;
}
