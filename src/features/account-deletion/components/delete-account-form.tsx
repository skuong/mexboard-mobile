import { Text, View } from 'react-native';
import { Button } from '@/components/button';
import { FormErrorText } from '@/features/auth/components/form-error-text';
import type { Session } from '@/features/auth/lib/auth-client';
import { useAccountDeletion } from '../hooks/use-account-deletion';
import { describeDeletionError } from '../lib/describe-deletion-error';
import { DeletionCodeForm } from './deletion-code-form';

export function DeleteAccountForm({ session }: { session: Session }) {
	const deletion = useAccountDeletion(session);
	const { emailCode, deleteAccount } = deletion;

	return (
		<View>
			{emailCode.isSuccess ? (
				<DeletionCodeForm deletion={deletion} email={session.user.email} />
			) : (
				<>
					<Text className="mb-4 text-[14px] leading-5 text-muted">
						We email a 6-digit code to {session.user.email} first, so nobody else can delete your
						account.
					</Text>
					<Button
						label="Email me a code"
						onPress={() => emailCode.mutate()}
						isLoading={emailCode.isPending}
					/>
				</>
			)}
			<FormErrorText message={describeDeletionError(deleteAccount.error ?? emailCode.error)} />
		</View>
	);
}
