import '@/global.css';

import { QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from 'expo-router/react-navigation';
import { ShareIntentProvider } from 'expo-share-intent';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Platform, useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppStack } from '@/components/app-stack';
import { authClient } from '@/features/auth/lib/auth-client';
import { hasStoredSession } from '@/features/auth/lib/has-stored-session';
import { isUploadingInBackground } from '@/features/file-transfers/lib/file-upload-module';
import { removeLeftoverSendCopies } from '@/features/file-transfers/lib/send-copies';
import { configureNotifications } from '@/features/notifications/lib/configure-notifications';
import { useTileSendConfig } from '@/features/quick-send/hooks/use-tile-send-config';
import { listUnfinishedFiles } from '@/features/send/lib/unfinished-send';
import { useApplyThemePreference } from '@/features/settings/hooks/use-apply-theme-preference';
import { ToastOverlay } from '@/features/toast/toast-overlay';
import { queryClient } from '@/lib/query-client';
import { navigationThemes } from '@/theme/navigation-theme';

/**
 * Puts the tabs under a screen that a link opens first: they keep the sync connection, and are
 * what closing that screen shows.
 */
export const unstable_settings = { anchor: '(tabs)' };

SplashScreen.preventAutoHideAsync();
if (Platform.OS !== 'web') {
	configureNotifications().catch((error) => console.warn('Setting up notifications failed', error));
	if (!isUploadingInBackground()) removeLeftoverSendCopies(listUnfinishedFiles());
}

export default function RootLayout() {
	const colorScheme = useColorScheme();
	const { isPending } = authClient.useSession();
	// Only the first session check blocks rendering, and only with a session to check, so the app
	// opens at once without an account. A signed-out refetch also reports isPending, and
	// unmounting the navigator then would drop the screen that started it.
	const [isWaitingForSession, setIsWaitingForSession] = useState(hasStoredSession);
	useApplyThemePreference();
	useTileSendConfig();

	if (isWaitingForSession && !isPending) setIsWaitingForSession(false);

	useEffect(() => {
		if (!isWaitingForSession) SplashScreen.hideAsync();
	}, [isWaitingForSession]);

	if (isWaitingForSession) return null;

	return (
		<GestureHandlerRootView style={{ flex: 1 }}>
			<ShareIntentProvider>
				<QueryClientProvider client={queryClient}>
					<ThemeProvider
						value={colorScheme === 'dark' ? navigationThemes.dark : navigationThemes.light}
					>
						<SafeAreaProvider>
							<AppStack />
							<ToastOverlay />
							<StatusBar style="auto" />
						</SafeAreaProvider>
					</ThemeProvider>
				</QueryClientProvider>
			</ShareIntentProvider>
		</GestureHandlerRootView>
	);
}
