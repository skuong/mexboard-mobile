import { getServerUrl } from '@/lib/server-url';

/** One call to the server's `/api/sync-encryption` routes, signed in with the session token. */
export async function request<Body>(
	sessionToken: string,
	method: string,
	path: string,
	body?: unknown,
) {
	const response = await fetch(`${getServerUrl()}/api/sync-encryption${path}`, {
		method,
		headers: { Authorization: `Bearer ${sessionToken}`, 'Content-Type': 'application/json' },
		body: body === undefined ? undefined : JSON.stringify(body),
	});
	const parsed =
		response.status === 204 ? null : ((await response.json().catch(() => null)) as Body | null);
	return { status: response.status, body: parsed };
}

export function fail(action: string, status: number): never {
	throw new Error(`Could not ${action} (${status})`);
}
