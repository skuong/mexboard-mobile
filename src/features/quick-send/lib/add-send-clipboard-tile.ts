import { Alert } from 'react-native';
import { useToastStore } from '@/features/toast/toast-store';
import { quickSendModule } from './quick-send-module';

function explainHowToAddTheTile() {
	Alert.alert(
		'Add it from Quick Settings',
		'Swipe down twice from the top of the screen, tap the pencil, then drag Send clipboard into your tiles.',
	);
}

/**
 * Asks Android to add the Send clipboard tile. Android 12 and older can't
 * ask, and some phones refuse, so those get the steps to add it by hand.
 */
export async function addSendClipboardTile(): Promise<void> {
	if (!quickSendModule?.canAskToAddTile()) return explainHowToAddTheTile();

	const result = await quickSendModule.askToAddTile();
	if (result === 'failed') return explainHowToAddTheTile();
	if (result === 'not-added') return;
	useToastStore.getState().showToast({
		title: result === 'added' ? 'Tile added' : 'The tile is already in Quick Settings',
		message: 'Swipe down from the top and tap Send clipboard to send what you copied.',
	});
}
