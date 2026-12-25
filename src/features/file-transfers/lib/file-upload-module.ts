import { type NativeModule, requireOptionalNativeModule } from 'expo';
import type { OutgoingStatus } from '../file-transfer-store';
import { isUnderWay } from './outgoing-transfers';

/** A transfer the server knows about, with what the phone needs to seal and upload its files. */
export type BackgroundUpload = {
	transferId: string;
	serverUrl: string;
	sessionToken: string;
	deviceId: string;
	/** Who gets the files, for the notification, as in "all your devices". */
	target: string;
	files: {
		uri: string;
		size: number;
		/** In unpadded base64url. */
		key: string;
		isCompressed: boolean;
	}[];
};

export type BackgroundUploadState = {
	transferId: string;
	status: OutgoingStatus;
	sentBytes: number;
	/** The server's reason, or one of the phone's own with an HTTP status of 0. */
	failure: { reason: string; httpStatus: number } | null;
};

declare class FileUploadModule extends NativeModule<{
	onUploadsChange: (event: { uploads: BackgroundUploadState[] }) => void;
}> {
	/** False before Android 9, which lacks the cipher the native code uses. */
	isSupported(): boolean;
	/** Starts the upload while the app is on screen. How it goes comes as events. */
	start(upload: BackgroundUpload): void;
	/** False when the transfer isn't being uploaded here. */
	cancel(transferId: string): boolean;
	/** Every upload since the app started. */
	getUploads(): BackgroundUploadState[];
	/** Uploads that ended because Android closed the app. Each is returned once. */
	takeInterruptedUploads(): { transferId: string; fileCount: number }[];
}

const installedModule = requireOptionalNativeModule<FileUploadModule>('FileUpload');

/**
 * modules/quick-send's uploads, which carry on after the user leaves the app.
 * Null where the phone can't: iOS, the web and Android 8 and older.
 */
export const fileUploadModule = installedModule?.isSupported() ? installedModule : null;

/** Whether files are being uploaded right now, even by an app that was only just opened. */
export function isUploadingInBackground(): boolean {
	return !!fileUploadModule?.getUploads().some(({ status }) => isUnderWay(status));
}
