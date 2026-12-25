import { useOtherDevices } from '@/features/devices/hooks/use-other-devices';
import { FilesProblemFooter } from '@/features/file-transfers/components/files-problem-footer';
import { useSendFiles } from '@/features/file-transfers/hooks/use-send-files';
import { checkFilesToSend } from '@/features/file-transfers/lib/check-files-to-send';
import { useSheetTransfer } from '../hooks/use-sheet-transfer';
import { chooseFileRecipients } from '../lib/choose-file-recipients';
import { describeSendTarget } from '../lib/describe-send-target';
import { useSendSheetStore } from '../send-sheet-store';
import { SendButton } from './send-button';

/** Sends the files, or says what to remove first. */
export function SendFilesFooter() {
	const { otherDevices } = useOtherDevices();
	const chosenDevices = useSendSheetStore((state) => state.chosenDevices);
	const recipients = chooseFileRecipients(chosenDevices, otherDevices);
	const { files, send, isStarting, error } = useSendFiles(recipients);
	const { failureMessage } = useSheetTransfer();
	const problem = checkFilesToSend(files);
	const failure = error ?? failureMessage;

	if (problem) return <FilesProblemFooter problem={problem} />;
	return (
		<SendButton
			target={describeSendTarget(chosenDevices.map((device) => device.name))}
			onPress={send}
			isSending={isStarting}
			disabled={files.length === 0 || recipients.length === 0}
			failure={failure ? { isOffline: false, message: failure } : null}
		/>
	);
}
