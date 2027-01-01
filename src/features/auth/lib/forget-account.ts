import { useFileTransferStore } from '@/features/file-transfers/file-transfer-store';
import { stopAllTransfers } from '@/features/file-transfers/lib/stop-all-transfers';
import { useRemoteStore } from '@/features/presentation-remote/remote-store';
import { useSendSheetStore } from '@/features/send/send-sheet-store';
import { useSyncStore } from '@/features/sync/sync-store';
import { useKeyRequestPromptStore } from '@/features/sync-encryption/key-request-prompt-store';
import { useSyncEncryptionStore } from '@/features/sync-encryption/sync-encryption-store';
import { queryClient } from '@/lib/query-client';

export function forgetAccount() {
	stopAllTransfers();
	useFileTransferStore.setState(useFileTransferStore.getInitialState());
	useSyncStore.setState(useSyncStore.getInitialState());
	useSyncEncryptionStore.setState(useSyncEncryptionStore.getInitialState());
	useKeyRequestPromptStore.setState(useKeyRequestPromptStore.getInitialState());
	useRemoteStore.setState(useRemoteStore.getInitialState());
	useSendSheetStore.setState({ chosenDevices: [], fileTransferId: null });
	queryClient.clear();
}
