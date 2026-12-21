import { requireOptionalNativeModule } from 'expo';

type MexboardZstdModule = {
	compress(data: Uint8Array, level: number): Promise<Uint8Array>;
	/** Rejects when the data unpacks to more than `maxLength` bytes. */
	decompress(data: Uint8Array, maxLength: number): Promise<Uint8Array>;
};

/** zstd from the app's native code. Null on iOS and the web, which are built without it. */
export const mexboardZstd = requireOptionalNativeModule<MexboardZstdModule>('MexboardZstd');
