import { describe, expect, it, vi } from 'vitest';
import { QUERY_KEYS } from '@/constants/query-keys';
import { forgetAccount } from '@/features/auth/lib/forget-account';
import type { UserDevice } from '@/features/devices/devices-query';
import { useFileTransferStore } from '@/features/file-transfers/file-transfer-store';
import {
	endRunningTransfer,
	startRunningTransfer,
} from '@/features/file-transfers/lib/running-transfers';
import { useSendSheetStore } from '@/features/send/send-sheet-store';
import { generateSyncKey } from '@/features/sync-encryption/lib/sync-key';
import {
	getUsableSyncKey,
	useSyncEncryptionStore,
} from '@/features/sync-encryption/sync-encryption-store';
import { queryClient } from '@/lib/query-client';

const { cancelBackgroundUpload } = vi.hoisted(() => ({ cancelBackgroundUpload: vi.fn() }));
vi.mock('@/features/file-transfers/lib/file-upload-module', () => ({
	fileUploadModule: {
		getUploads: () => [{ transferId: 'background-upload' }],
		cancel: cancelBackgroundUpload,
	},
}));
vi.mock('expo-network', () => ({ addNetworkStateListener: () => ({ remove: () => undefined }) }));

const laptop = { id: 'laptop', name: 'Laptop' } as UserDevice;

describe('forgetting an account after it signs out', () => {
	it("drops its key, devices and transfers, but not what's in the Send sheet", () => {
		const key = generateSyncKey();
		useSyncEncryptionStore.setState({ localKey: key, account: { state: 'off' } });
		useFileTransferStore.getState().setClient({ sessionToken: 'token', deviceId: 'phone' });
		queryClient.setQueryData([QUERY_KEYS.DEVICES], [laptop]);
		useSendSheetStore.setState({ text: 'unsent text', chosenDevices: [laptop] });
		const upload = startRunningTransfer('upload');

		forgetAccount();

		expect(getUsableSyncKey()).toBeNull();
		expect(useSyncEncryptionStore.getState()).toMatchObject({
			localKey: null,
			account: { state: 'unknown' },
		});
		expect(useFileTransferStore.getState().client).toBeNull();
		expect(queryClient.getQueryData([QUERY_KEYS.DEVICES])).toBeUndefined();
		expect(upload.aborted).toBe(true);
		expect(cancelBackgroundUpload).toHaveBeenCalledWith('background-upload');
		expect(useSendSheetStore.getState()).toMatchObject({ text: 'unsent text', chosenDevices: [] });
		endRunningTransfer('upload');
	});
});
