import { useEffect } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { authClient } from '@/features/auth/lib/auth-client';
import { getDeviceId } from '@/features/devices/lib/device-id';
import { useSyncEncryptionStore } from '@/features/sync-encryption/sync-encryption-store';
import { getServerUrl } from '@/lib/server-url';
import { getTileSealing } from '../lib/get-tile-sealing';
import { quickSendModule, type TileSealing } from '../lib/quick-send-module';

/**
 * Keeps the Send clipboard tile's copy of the session and clip key current,
 * so it can send while the app is closed or paused, and clears it on sign-out.
 */
export function useTileSendConfig() {
	const { data: session, isPending } = authClient.useSession();
	const sessionToken = session?.session.token ?? null;
	const isEncryptionKnown = useSyncEncryptionStore((state) => state.account.state !== 'unknown');
	const sealing = useSyncEncryptionStore(useShallow(getTileSealing));

	useEffect(() => {
		if (!quickSendModule || isPending) return;
		if (!sessionToken) {
			quickSendModule.clearTileSendConfig().catch(warnTileConfigFailed);
			return;
		}
		// Until the server says whether encryption is on, keep what the tile has.
		if (!isEncryptionKnown) return;
		saveTileSendConfig(sessionToken, sealing).catch(warnTileConfigFailed);
	}, [isPending, sessionToken, isEncryptionKnown, sealing]);
}

async function saveTileSendConfig(sessionToken: string, sealing: TileSealing) {
	await quickSendModule?.saveTileSendConfig({
		serverUrl: getServerUrl(),
		sessionToken,
		deviceId: await getDeviceId(),
		sealing,
	});
}

function warnTileConfigFailed(error: unknown) {
	console.warn('Updating the Send clipboard tile failed', error);
}
