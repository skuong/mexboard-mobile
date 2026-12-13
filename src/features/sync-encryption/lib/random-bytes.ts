import { getRandomBytes } from 'expo-crypto';

/** Cryptographically secure random bytes from the operating system. */
export function randomBytes(length: number): Uint8Array {
	return getRandomBytes(length);
}
