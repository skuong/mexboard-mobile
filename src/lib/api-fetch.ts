import { getServerUrl } from '@/lib/server-url';

/** Calls the Mexboard API with the session token. Throws on a non-2xx response. */
export async function apiFetch<ResponseBody>(
	path: string,
	sessionToken: string,
	init: RequestInit = {},
): Promise<ResponseBody> {
	const response = await fetch(`${getServerUrl()}${path}`, {
		...init,
		headers: {
			Authorization: `Bearer ${sessionToken}`,
			'Content-Type': 'application/json',
			...init.headers,
		},
	});

	if (!response.ok) {
		throw new Error(`${init.method ?? 'GET'} ${path} failed with ${response.status}`);
	}
	return response.status === 204 ? (undefined as ResponseBody) : response.json();
}
