import { ToastAndroid } from 'react-native';
import { describeSendOutcome } from './describe-send-outcome';
import { sendClipOverHttp } from './send-clip-over-http';

/** What SendClipboardTaskService.kt passes in: the text it read from the clipboard. */
type SendClipboardTaskData = { text: string };

/** Sends the text the Send clipboard tile read, then says how it went. */
export async function sendClipboardTask({ text }: SendClipboardTaskData): Promise<void> {
	const outcome = await sendClipOverHttp(text);
	ToastAndroid.show(describeSendOutcome(outcome), ToastAndroid.SHORT);
}
