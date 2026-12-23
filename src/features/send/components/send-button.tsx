import { ArrowUp, RotateCw } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { Button } from '@/components/button';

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

/** The wide button at the foot of the Send sheet, with why the last try failed above it. */
export function SendButton({ target, onPress, isSending, disabled, failure }: SendButtonProps) {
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
