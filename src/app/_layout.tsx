import '@/global.css';

import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { ThemeProvider } from 'expo-router/react-navigation';
import { ShareIntentProvider } from 'expo-share-intent';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Platform, useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { authClient } from '@/features/auth/lib/auth-client';
import { isUploadingInBackground } from '@/features/file-transfers/lib/file-upload-module';
import { removeLeftoverSendCopies } from '@/features/file-transfers/lib/send-copies';
import { configureNotifications } from '@/features/notifications/lib/configure-notifications';
import { useTileSendConfig } from '@/features/quick-send/hooks/use-tile-send-config';
import { useOpenSendAfterSignIn } from '@/features/send/hooks/use-open-send-after-sign-in';
import { useApplyThemePreference } from '@/features/settings/hooks/use-apply-theme-preference';
import { ToastOverlay } from '@/features/toast/toast-overlay';
import { queryClient } from '@/lib/query-client';
import { navigationThemes } from '@/theme/navigation-theme';

/** Puts the tabs under a sheet that a link opens first, since they keep the sync connection. */
export const unstable_settings = { anchor: '(tabs)' };

SplashScreen.preventAutoHideAsync();
if (Platform.OS !== 'web') {
	configureNotifications().catch((error) => console.warn('Setting up notifications failed', error));
	if (!isUploadingInBackground()) removeLeftoverSendCopies();
}

export default function RootLayout() {
	const colorScheme = useColorScheme();
	const { data: session, isPending } = authClient.useSession();
	const isSignedIn = !!session;
	// Only the first session check blocks rendering. A signed-out refetch also reports isPending,
	// and unmounting the navigator then would drop the screen that started it.
	const [hasCheckedSession, setHasCheckedSession] = useState(false);
	useApplyThemePreference();
	useTileSendConfig();
	useOpenSendAfterSignIn(hasCheckedSession ? isSignedIn : null);

	useEffect(() => {
		if (isPending || hasCheckedSession) return;
		setHasCheckedSession(true);
		SplashScreen.hideAsync();
	}, [isPending, hasCheckedSession]);

	if (!hasCheckedSession) return null;

	return (
		<GestureHandlerRootView style={{ flex: 1 }}>
			<ShareIntentProvider>
				<QueryClientProvider client={queryClient}>
					<ThemeProvider
						value={colorScheme === 'dark' ? navigationThemes.dark : navigationThemes.light}
					>
						<SafeAreaProvider>
							<Stack screenOptions={{ headerShown: false }}>
								<Stack.Protected guard={isSignedIn}>
									<Stack.Screen name="(tabs)" />
									<Stack.Screen
										name="clip/[id]"
										options={{
											presentation: 'formSheet',
											sheetAllowedDetents: [0.75, 1],
											sheetGrabberVisible: true,
											sheetCornerRadius: 28,
										}}
									/>
									<Stack.Screen
										name="send"
										options={{
											presentation: 'formSheet',
											sheetAllowedDetents: [0.9],
											sheetGrabberVisible: true,
											sheetCornerRadius: 28,
										}}
									/>
									<Stack.Screen
										name="received-file"
										options={{
											presentation: 'formSheet',
											sheetAllowedDetents: [0.6, 1],
											sheetGrabberVisible: true,
											sheetCornerRadius: 28,
										}}
									/>
									<Stack.Screen name="encryption" />
									<Stack.Screen name="remote" />
									<Stack.Screen
										name="approve-device"
										options={{
											presentation: 'formSheet',
											sheetAllowedDetents: [0.7, 1],
											sheetGrabberVisible: true,
											sheetCornerRadius: 28,
										}}
									/>
								</Stack.Protected>
								<Stack.Protected guard={!isSignedIn}>
									<Stack.Screen name="sign-in" />
								</Stack.Protected>
							</Stack>
							<ToastOverlay />
							<StatusBar style="auto" />
						</SafeAreaProvider>
					</ThemeProvider>
				</QueryClientProvider>
			</ShareIntentProvider>
		</GestureHandlerRootView>
	);
}
