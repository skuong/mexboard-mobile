import { router } from 'expo-router';
import { Lock, X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/button';
import { IconButton } from '@/components/icon-button';
import type { UserDevice } from '@/features/devices/devices-query';
import { useOtherDevices } from '@/features/devices/hooks/use-other-devices';
import { FilesToSendList } from '@/features/file-transfers/components/files-to-send-list';
import { OutgoingTransferProgress } from '@/features/file-transfers/components/outgoing-transfer-progress';
import { useFileTransferStore } from '@/features/file-transfers/file-transfer-store';
import { useFilesToSendStore } from '@/features/file-transfers/files-to-send-store';
import { useSendFiles } from '@/features/file-transfers/hooks/use-send-files';
import { cancelOutgoingTransfer } from '@/features/file-transfers/lib/cancel-outgoing-transfer';
import { checkFilesToSend } from '@/features/file-transfers/lib/check-files-to-send';
import { clearSendCache } from '@/features/file-transfers/lib/copy-to-send-cache';
import { SendToPicker } from '@/features/send/components/send-to-picker';
import { useThemeColors } from '@/theme/use-theme-colors';

const UPDATE_NEEDED = 'update needed';

export default function SendFilesScreen() {
	const colors = useThemeColors();
	const otherDevices = useOtherDevices();
	const devicesThatCanReceive = otherDevices.filter((device) => device.canReceiveFiles);
	const [chosenDevices, setChosenDevices] = useState<UserDevice[]>([]);
	const { files, send, transferId, isStarting, error } = useSendFiles(devicesThatCanReceive);
	const status = useFileTransferStore((state) =>
		transferId ? state.outgoing[transferId]?.status : null,
	);
	const isUploading = status === 'uploading';
	const canSend =
		!transferId && files.length > 0 && !checkFilesToSend(files) && devicesThatCanReceive.length > 0;

	// The copies in the cache are only needed until the upload ends.
	useEffect(() => {
		if (status && status !== 'uploading') clearSendCache();
	}, [status]);

	const onClose = () => {
		if (!isUploading) {
			useFilesToSendStore.getState().clearFiles();
			if (!transferId) clearSendCache();
		}
		router.back();
	};

	const onCancel = () => {
		const client = useFileTransferStore.getState().client;
		if (client && transferId) cancelOutgoingTransfer(client, transferId).catch(console.warn);
	};

	const title = files.length === 1 ? 'Send 1 file' : `Send ${files.length} files`;

	return (
		<SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, backgroundColor: colors.background }}>
			<View className="flex-row items-center justify-between px-5 pb-2 pt-4">
				<IconButton icon={X} shape="circle" accessibilityLabel="Close" onPress={onClose} />
				<Text className="text-[17px] font-semibold text-foreground">{title}</Text>
				<Button
					label="Send"
					size="sm"
					onPress={() => send(chosenDevices)}
					isLoading={isStarting}
					disabled={!canSend}
				/>
			</View>
			<ScrollView contentContainerClassName="px-5 pb-8">
				{transferId && <OutgoingTransferProgress transferId={transferId} />}
				<FilesToSendList isLocked={!!transferId} />
				{!transferId && (
					<SendToPicker
						devices={otherDevices}
						chosenDevices={chosenDevices}
						onChange={setChosenDevices}
						getUnavailableReason={(device) => (device.canReceiveFiles ? null : UPDATE_NEEDED)}
					/>
				)}
				{error && <Text className="mt-3 text-[13px] leading-5 text-muted">{error}</Text>}
				{!transferId && (
					<View className="mt-5 flex-row gap-2.5 rounded-2xl border border-border p-3.5">
						<Lock size={15} strokeWidth={1.9} color={colors.muted} />
						<Text className="flex-1 text-[13px] leading-5 text-muted">
							Encrypted on this phone before it leaves. The server keeps it for 3 days, or until
							every device has it.
						</Text>
					</View>
				)}
			</ScrollView>
			{(isUploading || status === 'sent') && (
				<View className="px-5 pb-3">
					<Button
						label={isUploading ? 'Cancel' : 'Take back'}
						variant="secondary"
						onPress={onCancel}
					/>
				</View>
			)}
		</SafeAreaView>
	);
}
