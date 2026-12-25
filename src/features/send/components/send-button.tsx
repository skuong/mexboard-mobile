import { ArrowUp, RotateCw } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { Button } from '@/components/button';
import { useIsSignedIn } from '@/features/auth/hooks/use-is-signed-in';
import {
	type SyncEncryptionStatus,
	useSyncEncryptionStatus,
} from '@/features/sync-encryption/hooks/use-sync-encryption-status';
import { SetUpEncryptionToSend } from './set-up-encryption-to-send';
import { SignInToSend } from './sign-in-to-send';

export type SendFailure = {
	/** True when Mexboard couldn't be reached at all. */
	isOffline: boolean;
	message: string;
};

type SendButtonProps = {
	/** Where it goes, as in "Send to all your devices". */
	target: string;
	onPress: () => void;
	isSending: boolean;
	disabled: boolean;
	/** The last try's failure; the button then offers to try again. */
	failure: SendFailure | null;
};

function describeLabel(target: string, failure: SendFailure | null): string {
	if (!failure) return `Send to ${target}`;
	return failure.isOffline ? 'Offline · Retry' : "Couldn't send · Retry";
}

/** The encryption states that only the person can end, on the encryption screen. */
const NEEDS_SETTING_UP: SyncEncryptionStatus['state'][] = [
	'needs-approval',
	'check-security-code',
	'turned-off-elsewhere',
];

/**
 * The wide button at the foot of the Send sheet, with why the last try failed above it. While
 * nothing can be sent yet, the step that is missing takes its place.
 */
export function SendButton({ target, onPress, isSending, disabled, failure }: SendButtonProps) {
	const isSignedIn = useIsSignedIn();
	const encryption = useSyncEncryptionStatus();
	if (!isSignedIn) return <SignInToSend />;
	if (NEEDS_SETTING_UP.includes(encryption.state)) return <SetUpEncryptionToSend />;

	return (
		<View className="gap-2.5 pt-3">
			{failure && (
				<Text className="text-center text-[13px] leading-5 text-muted">{failure.message}</Text>
			)}
			<Button
				label={describeLabel(target, failure)}
				icon={failure ? RotateCw : ArrowUp}
				onPress={onPress}
				isLoading={isSending}
				disabled={disabled}
			/>
		</View>
	);
}
