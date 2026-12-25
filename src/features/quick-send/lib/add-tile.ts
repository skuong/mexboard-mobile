import { Alert } from 'react-native';
import { useToastStore } from '@/features/toast/toast-store';
import { type AppTile, quickSendModule } from './quick-send-module';

const TILES: Record<AppTile, { label: string; howToUse: string }> = {
	'send-clipboard': {
		label: 'Send clipboard',
		howToUse: 'Swipe down from the top and tap Send clipboard to send what you copied.',
	},
	'send-files': {
		label: 'Send files',
		howToUse: 'Swipe down from the top and tap Send files to pick photos or files.',
	},
};

function explainHowToAddTheTile(label: string) {
	Alert.alert(
		'Add it from Quick Settings',
		`Swipe down twice from the top of the screen, tap the pencil, then drag ${label} into your tiles.`,
	);
}

/**
 * Asks Android to add one of the app's tiles. Android 12 and older can't
 * ask, and some phones refuse, so those get the steps to add it by hand.
 */
export async function addTile(tile: AppTile): Promise<void> {
	const { label, howToUse } = TILES[tile];
	if (!quickSendModule?.canAskToAddTile()) return explainHowToAddTheTile(label);

	const result = await quickSendModule.askToAddTile(tile);
	if (result === 'failed') return explainHowToAddTheTile(label);
	if (result === 'not-added') return;
	useToastStore.getState().showToast({
		title: result === 'added' ? 'Tile added' : 'The tile is already in Quick Settings',
		message: howToUse,
	});
}
