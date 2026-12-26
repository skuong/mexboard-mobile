import { type NativeModule, requireOptionalNativeModule } from 'expo';
import type { DirectEndpoint } from './direct-messages';

export type DirectDownload = {
	transferId: string;
	endpoint: DirectEndpoint;
	files: {
		/** Where to save the opened file. */
		uri: string;
		size: number;
		/** In unpadded base64url. */
		key: string;
		isCompressed: boolean;
	}[];
};

export type DirectDownloadProgress = { transferId: string; receivedBytes: number };

declare class DirectDownloadModule extends NativeModule<{
	/** The first one, with no bytes yet, means that the phone reached the computer. */
	onProgress: (progress: DirectDownloadProgress) => void;
}> {
	/** False before Android 9, which lacks the cipher the native code uses. */
	isSupported(): boolean;
	/** Rejects when the transfer breaks off. */
	receive(download: DirectDownload): Promise<'received' | 'stopped' | 'unreachable'>;
	/** Also tells the computer that the user doesn't want the files. */
	stop(transferId: string): void;
}

const installedModule = requireOptionalNativeModule<DirectDownloadModule>('DirectDownload');

/** Null where the phone can't receive files directly: iOS, the web and Android 8 and older. */
export const directDownloadModule = installedModule?.isSupported() ? installedModule : null;
