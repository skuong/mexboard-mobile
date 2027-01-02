import { type NativeModule, requireOptionalNativeModule } from 'expo';
import type { OutgoingStatus } from '../file-transfer-store';
import type { DirectEndpoint } from './direct-messages';
import type { DirectProblem } from './direct-problem';
import type { FileOfferOutcome } from './file-transfer-protocol';
import { isUnderWay } from './outgoing-transfers';

export type BackgroundUpload = {
	transferId: string;
	serverUrl: string;
	sessionToken: string;
	deviceId: string;
	target: string;
	sealedManifest: string;
	serverDeviceIds: string[];
	directEndpoints: DirectEndpoint[];
	files: {
		uri: string;
		size: number;
		key: string;
		isCompressed: boolean;
		largestSealedSize: number;
	}[];
};

export type BackgroundUploadState = {
	transferId: string;
	status: OutgoingStatus;
	sentBytes: number;
	isDirect: boolean;
	directOutcomes: Record<string, FileOfferOutcome>;
	directProblems: Record<string, DirectProblem>;
	failure: { reason: string; httpStatus: number } | null;
};

declare class FileUploadModule extends NativeModule<{
	onUploadsChange: (event: { uploads: BackgroundUploadState[] }) => void;
}> {
	isSupported(): boolean;
	isOnLocalNetwork(): boolean;
	start(upload: BackgroundUpload): void;
	cancel(transferId: string): boolean;
	getUploads(): BackgroundUploadState[];
	takeInterruptedUploads(): { transferId: string; fileCount: number }[];
}

const installedModule = requireOptionalNativeModule<FileUploadModule>('FileUpload');

export const fileUploadModule = installedModule?.isSupported() ? installedModule : null;

export function isUploadingInBackground(): boolean {
	return !!fileUploadModule?.getUploads().some(({ status }) => isUnderWay(status));
}
