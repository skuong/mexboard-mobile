import { type NativeModule, requireOptionalNativeModule } from 'expo';
import type { DirectEndpoint } from './direct-messages';
import type { DirectProblem } from './direct-problem';

export type DirectDownload = {
	transferId: string;
	endpoint: DirectEndpoint;
	files: {
		uri: string;
		size: number;
		key: string;
		isCompressed: boolean;
	}[];
};

export type DirectDownloadProgress = { transferId: string; receivedBytes: number };

export declare class DirectDownloadModule extends NativeModule<{
	onProgress: (progress: DirectDownloadProgress) => void;
}> {
	isSupported(): boolean;
	receive(download: DirectDownload): Promise<'received' | 'stopped' | DirectProblem>;
	stop(transferId: string): void;
}

const installedModule = requireOptionalNativeModule<DirectDownloadModule>('DirectDownload');

export const directDownloadModule = installedModule?.isSupported() ? installedModule : null;
