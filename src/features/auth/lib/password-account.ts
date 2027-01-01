import { authClient } from '@/features/auth/lib/auth-client';

type Credentials = { email: string; password: string };
type NewAccount = Credentials & { name: string; hasAgreedToLegalPages: boolean };

const FROM_PHONE = { headers: { platform: 'mobile' } };

export function signInWithPassword(credentials: Credentials) {
	return authClient.signIn.email(credentials, FROM_PHONE);
}

export function signUpWithPassword(account: NewAccount) {
	return authClient.signUp.email(account, FROM_PHONE);
}
