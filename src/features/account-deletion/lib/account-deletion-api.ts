import { apiFetch } from '@/lib/api-fetch';

export const DELETION_CODE_LENGTH = 6;

export function emailDeletionCode(sessionToken: string) {
	return apiFetch<void>('/api/account-deletion/code', sessionToken, { method: 'POST' });
}

export function deleteAccountOnServer(sessionToken: string, code: string) {
	return apiFetch<void>('/api/account-deletion/confirm', sessionToken, {
		method: 'POST',
		body: JSON.stringify({ code }),
	});
}
