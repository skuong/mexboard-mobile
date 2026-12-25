import { History } from 'lucide-react-native';
import { Alert } from 'react-native';
import { useClipStore } from '@/features/clipboard/clip-store';
import { SettingsRow } from '@/features/settings/components/settings-row';

export function ClearHistoryRow() {
	const clearHistory = useClipStore((state) => state.clearHistory);

	const confirmClearHistory = () => {
		Alert.alert(
			'Clear clip history?',
			'Every clip in your Inbox will be deleted from this phone.',
			[
				{ text: 'Cancel', style: 'cancel' },
				{ text: 'Clear', style: 'destructive', onPress: clearHistory },
			],
		);
	};

	return <SettingsRow icon={History} label="Clear history" onPress={confirmClearHistory} />;
}
