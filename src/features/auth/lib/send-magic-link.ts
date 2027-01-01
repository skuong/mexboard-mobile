import { authClient } from '@/features/auth/lib/auth-client';

type MagicLinkRequest = { email: string; hasAgreedToLegalPages: boolean };

export function sendMagicLink(person: MagicLinkRequest) {
	const request = { ...person, callbackURL: 'mexboard://' };
	return authClient.signIn.magicLink(request, { headers: { platform: 'mobile' } });
}
