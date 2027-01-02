import { fileUploadModule } from './file-upload-module';

export function isOnLocalNetwork(): boolean {
	return fileUploadModule?.isOnLocalNetwork() ?? false;
}
