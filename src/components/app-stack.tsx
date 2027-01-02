import { Stack } from 'expo-router';
import { useIsSignedIn } from '@/features/auth/hooks/use-is-signed-in';

function sheetThatOpensAtFirstHeight(sharesOfScreen: number[]) {
	return {
		presentation: 'formSheet',
		sheetAllowedDetents: sharesOfScreen,
		sheetGrabberVisible: true,
		sheetCornerRadius: 28,
	} as const;
}

export function AppStack() {
	const isSignedIn = useIsSignedIn();

	return (
		<Stack screenOptions={{ headerShown: false }}>
			<Stack.Screen name="(tabs)" />
			<Stack.Screen name="clip/[id]" options={sheetThatOpensAtFirstHeight([0.75, 1])} />
			<Stack.Screen name="send" options={sheetThatOpensAtFirstHeight([0.9])} />
			<Stack.Screen name="licenses/index" />
			<Stack.Screen name="licenses/[title]" />
			<Stack.Protected guard={isSignedIn}>
				<Stack.Screen name="received-file" options={sheetThatOpensAtFirstHeight([0.6, 1])} />
				<Stack.Screen name="encryption" />
				<Stack.Screen name="delete-account" />
				<Stack.Screen name="remote" />
				<Stack.Screen name="approve-device" options={sheetThatOpensAtFirstHeight([0.7, 1])} />
			</Stack.Protected>
			<Stack.Protected guard={!isSignedIn}>
				<Stack.Screen name="sign-in" options={{ presentation: 'modal' }} />
				<Stack.Screen name="api/auth/magic-link/verify" options={{ presentation: 'modal' }} />
			</Stack.Protected>
		</Stack>
	);
}
