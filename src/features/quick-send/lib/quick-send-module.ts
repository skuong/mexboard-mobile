import { requireOptionalNativeModule } from 'expo';

export type AddTileResult = 'added' | 'already-added' | 'not-added' | 'failed';

type QuickSendModule = {
	/** True on Android 13 and later, which can ask to add a tile. */
	canAskToAddTile(): boolean;
	askToAddTile(): Promise<AddTileResult>;
};

/** modules/quick-send. Null where it isn't built in: iOS, web and Expo Go. */
export const quickSendModule = requireOptionalNativeModule<QuickSendModule>('QuickSend');
