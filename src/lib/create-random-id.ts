/** A unique-enough id: the current time plus random characters. Not for secrets. */
export function createRandomId(): string {
	const randomPart = Math.random().toString(36).slice(2, 10);
	return `${Date.now()}-${randomPart}`;
}
