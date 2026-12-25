import { requireOptionalNativeModule } from 'expo';

/** The app's Quick Settings tiles, as AppTile.kt names them. */
export type AppTile = 'send-clipboard' | 'send-files';

export type AddTileResult = 'added' | 'already-added' | 'not-added' | 'failed';

/** How the tile should send: the same choice prepareOutgoingClip makes. */
export type TileSealing =
	/** clipKey is getClipCipherKey's key in unpadded base64url. */
	| { mode: 'sealed'; keyId: string; clipKey: string }
	| { mode: 'plain' }
	/** Encryption is on but this phone has no usable key yet. */
	| { mode: 'not-ready' };

/** What the Send clipboard tile needs to send a clip without the app running. */
export type TileSendConfig = {
	serverUrl: string;
	sessionToken: string;
	deviceId: string;
	sealing: TileSealing;
};

type QuickSendModule = {
	/** True on Android 13 and later, which can ask to add a tile. */
	canAskToAddTile(): boolean;
	askToAddTile(tile: AppTile): Promise<AddTileResult>;
	/** Kept in the Android Keystore-sealed storage of TileSendConfigStore.kt. */
	saveTileSendConfig(config: TileSendConfig): Promise<void>;
	clearTileSendConfig(): Promise<void>;
	/** The text of a tile tap while signed out, or null. The next call no longer gets it. */
	takeTextFromTile(): string | null;
};

/** modules/quick-send. Null where it isn't built in: iOS, web and Expo Go. */
export const quickSendModule = requireOptionalNativeModule<QuickSendModule>('QuickSend');
