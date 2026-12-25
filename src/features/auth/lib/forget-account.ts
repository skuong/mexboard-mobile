import { useFileTransferStore } from '@/features/file-transfers/file-transfer-store';
import { stopAllRunningTransfers } from '@/features/file-transfers/lib/running-transfers';
import { useRemoteStore } from '@/features/presentation-remote/remote-store';
import { useSendSheetStore } from '@/features/send/send-sheet-store';
import { useSyncStore } from '@/features/sync/sync-store';
import { useKeyRequestPromptStore } from '@/features/sync-encryption/key-request-prompt-store';
import { useSyncEncryptionStore } from '@/features/sync-encryption/sync-encryption-store';
import { queryClient } from '@/lib/query-client';

/**
 * Drops what the app holds in memory about an account once it signs out, since the app stays
 * open without one. Its clips and files stay stored on the phone, hidden, and so does its key.
 */
export function forgetAccount() {
	stopAllRunningTransfers();
	useFileTransferStore.setState(useFileTransferStore.getInitialState());
	useSyncStore.setState(useSyncStore.getInitialState());
	useSyncEncryptionStore.setState(useSyncEncryptionStore.getInitialState());
	useKeyRequestPromptStore.setState(useKeyRequestPromptStore.getInitialState());
	useRemoteStore.setState(useRemoteStore.getInitialState());
	// The Send sheet can stay open with its text and files, but the devices were the account's.
	useSendSheetStore.setState({ chosenDevices: [], fileTransferId: null });
	queryClient.clear();
}
