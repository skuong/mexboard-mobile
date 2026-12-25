import { quickSendModule } from './quick-send-module';

/** The text the Send clipboard tile read when it couldn't send it itself. Given out once. */
export function takeTextFromTile(): string | undefined {
	return quickSendModule?.takeTextFromTile() ?? undefined;
}
