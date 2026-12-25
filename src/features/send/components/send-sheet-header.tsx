import { router } from 'expo-router';
import { X } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { IconButton } from '@/components/icon-button';
import { SegmentedControl } from '@/components/segmented-control';
import { useSheetTransfer } from '../hooks/use-sheet-transfer';
import { type SendKind, useSendSheetStore } from '../send-sheet-store';

const KIND_OPTIONS: { value: SendKind; label: string }[] = [
	{ value: 'text', label: 'Text' },
	{ value: 'files', label: 'Files' },
];

/** "Send", the close button, and the Text and Files tabs, which make way for a transfer's progress. */
export function SendSheetHeader() {
	const kind = useSendSheetStore((state) => state.kind);
	const isShowingTransfer = !!useSheetTransfer().activeTransferId && kind === 'files';
	const { setKind } = useSendSheetStore.getState();

	return (
		<View className="pb-4">
			<View className="flex-row items-center justify-between pb-3">
				<Text className="text-[20px] font-bold text-foreground">Send</Text>
				<IconButton icon={X} shape="circle" accessibilityLabel="Close" onPress={router.back} />
			</View>
			{!isShowingTransfer && (
				<SegmentedControl
					options={KIND_OPTIONS}
					selectedValue={kind}
					onChange={setKind}
					isFullWidth
				/>
			)}
		</View>
	);
}
