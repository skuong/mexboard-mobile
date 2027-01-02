import { useMutation } from '@tanstack/react-query';
import type { Session } from '@/features/auth/lib/auth-client';
import { useToastStore } from '@/features/toast/toast-store';
import { deleteAccountOnServer, emailDeletionCode } from '../lib/account-deletion-api';
import { type ClipsAfterDeletion, leaveDeletedAccount } from '../lib/leave-deleted-account';

type ConfirmedDeletion = { code: string; clipsAfterDeletion: ClipsAfterDeletion };

export function useAccountDeletion({ session, user }: Session) {
	return {
		emailCode: useMutation({ mutationFn: () => emailDeletionCode(session.token) }),
		deleteAccount: useMutation({
			mutationFn: async ({ code, clipsAfterDeletion }: ConfirmedDeletion) => {
				await deleteAccountOnServer(session.token, code);
				await leaveDeletedAccount(user.id, clipsAfterDeletion);
				useToastStore.getState().showToast({ title: 'Your account is deleted' });
			},
		}),
	};
}

export type AccountDeletion = ReturnType<typeof useAccountDeletion>;
