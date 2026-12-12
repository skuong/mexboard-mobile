/** The Mexboard server (skuong/mexboard.com, apps/hono). */
export function getServerUrl(): string {
	const url = process.env.EXPO_PUBLIC_BETTER_AUTH_URL;
	if (!url) throw new Error('Set EXPO_PUBLIC_BETTER_AUTH_URL');
	return url.replace(/\/$/, '');
}
