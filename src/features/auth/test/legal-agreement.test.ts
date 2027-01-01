import { magicLinkClient } from 'better-auth/client/plugins';
import { createAuthClient } from 'better-auth/react';
import { afterEach, expect, it, vi } from 'vitest';
import { signUpWithPassword } from '@/features/auth/lib/password-account';
import { sendMagicLink } from '@/features/auth/lib/send-magic-link';

const { fetchFromServer } = vi.hoisted(() => ({
	fetchFromServer: vi.fn(async (_url: unknown, _request?: RequestInit) => Response.json({})),
}));
vi.mock('@/features/auth/lib/auth-client', () => ({
	authClient: createAuthClient({
		baseURL: 'https://api.example',
		plugins: [magicLinkClient()],
		fetchOptions: { customFetchImpl: fetchFromServer },
	}),
}));

const lastSentBody = () => JSON.parse(String(fetchFromServer.mock.lastCall?.[1]?.body));

afterEach(() => void fetchFromServer.mockClear());

it('tells the server that the person agreed when a password makes the account', async () => {
	await signUpWithPassword({
		name: 'Ada',
		email: 'ada@mail.example',
		password: 'correct horse',
		hasAgreedToLegalPages: true,
	});
	expect(lastSentBody()).toMatchObject({ hasAgreedToLegalPages: true });
});

it('tells the server that the person agreed when an emailed link can make the account', async () => {
	await sendMagicLink({ email: 'ada@mail.example', hasAgreedToLegalPages: true });
	expect(lastSentBody()).toMatchObject({ hasAgreedToLegalPages: true });
});
