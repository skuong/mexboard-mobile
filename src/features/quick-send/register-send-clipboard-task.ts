import { AppRegistry, Platform } from 'react-native';
import { sendClipboardTask } from './lib/send-clipboard-task';

/** Must match TASK_NAME in modules/quick-send's SendClipboardTaskService.kt. */
const SEND_CLIPBOARD_TASK = 'MexboardSendClipboard';

// Registered before the app's screens load, since the tile can start React Native without them.
if (Platform.OS === 'android') {
	AppRegistry.registerHeadlessTask(SEND_CLIPBOARD_TASK, () => sendClipboardTask);
}
