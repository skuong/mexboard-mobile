import { Stack } from 'expo-router';
import { useIsSignedIn } from '@/features/auth/hooks/use-is-signed-in';

/** A sheet that opens at the first height, as a share of the screen. */
function sheetOptions(allowedHeights: number[]) {
	return {
		presentation: 'formSheet',
		sheetAllowedDetents: allowedHeights,
		sheetGrabberVisible: true,
		sheetCornerRadius: 28,
	} as const;
}

/**
 * The app's screens. Clips and the Send sheet are open to everyone; the rest show things that
 * belong to an account. The sign-in screens leave the stack as soon as someone signs in, which
 * uncovers the screen they were opened from.
 */
export function AppStack() {
	const isSignedIn = useIsSignedIn();

	return (
		<Stack screenOptions={{ headerShown: false }}>
			<Stack.Screen name="(tabs)" />
			<Stack.Screen name="clip/[id]" options={sheetOptions([0.75, 1])} />
			<Stack.Screen name="send" options={sheetOptions([0.9])} />
			<Stack.Protected guard={isSignedIn}>
				<Stack.Screen name="received-file" options={sheetOptions([0.6, 1])} />
				<Stack.Screen name="encryption" />
				<Stack.Screen name="remote" />
				<Stack.Screen name="approve-device" options={sheetOptions([0.7, 1])} />
			</Stack.Protected>
			<Stack.Protected guard={!isSignedIn}>
				<Stack.Screen name="sign-in" options={{ presentation: 'modal' }} />
				<Stack.Screen name="api/auth/magic-link/verify" options={{ presentation: 'modal' }} />
			</Stack.Protected>
		</Stack>
	);
}
