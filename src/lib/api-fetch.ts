import { ApiError } from '@/lib/api-error';
import { getServerUrl } from '@/lib/server-url';

async function readServerError(response: Response): Promise<string | null> {
	const reply: unknown = await response.json().catch(() => null);
	const isErrorReply = typeof reply === 'object' && reply !== null && 'error' in reply;
	return isErrorReply && typeof reply.error === 'string' ? reply.error : null;
}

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
		const fallback = `${init.method ?? 'GET'} ${path} failed with ${response.status}`;
		throw new ApiError((await readServerError(response)) ?? fallback, response.status);
	}
	return response.status === 204 ? (undefined as ResponseBody) : response.json();
}
