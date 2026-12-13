import { randomBytes } from 'node:crypto';

/** Stands in for expo-crypto in unit tests, which run in Node. */
export function getRandomBytes(length: number): Uint8Array {
	return new Uint8Array(randomBytes(length));
}
