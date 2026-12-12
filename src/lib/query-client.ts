import { onlineManager, QueryClient } from '@tanstack/react-query';
import { addNetworkStateListener } from 'expo-network';

// Let TanStack Query pause and resume requests as the phone loses and regains network.
onlineManager.setEventListener((setOnline) => {
	const subscription = addNetworkStateListener(({ isConnected }) => setOnline(!!isConnected));
	return () => subscription.remove();
});

export const queryClient = new QueryClient();
