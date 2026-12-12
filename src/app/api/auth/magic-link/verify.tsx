import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { Button } from '@/components/button';
import { authClient } from '@/features/auth/lib/auth-client';
import { useThemeColors } from '@/theme/use-theme-colors';

/**
 * Opened by the email sign-in link. The server's desktop (Tauri) plugin turns the link into
 * mexboard:///api/auth/magic-link/verify?token=… without using the token, so the app verifies
 * it here and the auth client stores the session.
 */
export default function MagicLinkVerifyScreen() {
	const { token } = useLocalSearchParams<{ token?: string }>();
	const { data: session } = authClient.useSession();
	const colors = useThemeColors();
	const [errorMessage, setErrorMessage] = useState<string | null>(
		token ? null : 'This sign-in link is missing its token.',
	);
	const hasStarted = useRef(false);

	useEffect(() => {
		if (!token || hasStarted.current) return;
		hasStarted.current = true;

		verifyToken(token).then((message) => {
			if (message) setErrorMessage(message);
			// /magic-link/verify isn't one of the paths that refresh the session by themselves.
			else authClient.$store.notify('$sessionSignal');
		});
	}, [token]);

	if (session) return <Redirect href="/" />;

	return (
		<View className="flex-1 items-center justify-center gap-4 bg-background px-6">
			{errorMessage ? (
				<>
					<Text className="text-center text-base font-semibold text-foreground">
						Couldn't sign you in
					</Text>
					<Text className="text-center text-[14px] leading-5 text-muted">{errorMessage}</Text>
					<Button label="Back to sign in" onPress={() => router.replace('/sign-in')} />
				</>
			) : (
				<>
					<ActivityIndicator color={colors.foreground} />
					<Text className="text-[14px] text-muted">Signing you in…</Text>
				</>
			)}
		</View>
	);
}

const INVALID_LINK_MESSAGE =
	'This sign-in link is invalid, expired or already used. Request a new one.';

/**
 * Returns an error message, or null once signed in. On a bad token the server answers with a
 * redirect to its own base URL instead of an error, and fetch follows it: that either fails to
 * connect or returns something that isn't a session.
 */
async function verifyToken(token: string): Promise<string | null> {
	try {
		const { data, error } = await authClient.magicLink.verify({ query: { token } });
		if (error) return error.message ?? INVALID_LINK_MESSAGE;
		return data && 'session' in data ? null : INVALID_LINK_MESSAGE;
	} catch {
		return INVALID_LINK_MESSAGE;
	}
}
