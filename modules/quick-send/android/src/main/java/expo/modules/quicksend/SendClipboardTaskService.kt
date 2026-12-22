package expo.modules.quicksend

import android.content.Context
import android.content.Intent
import com.facebook.react.HeadlessJsTaskService
import com.facebook.react.bridge.Arguments
import com.facebook.react.jstasks.HeadlessJsTaskConfig

/**
 * Runs the JavaScript task that seals and sends the text, starting React
 * Native without a screen when the app isn't open. The task is registered in
 * src/features/quick-send/register-send-clipboard-task.ts.
 */
class SendClipboardTaskService : HeadlessJsTaskService() {
  override fun getTaskConfig(intent: Intent?): HeadlessJsTaskConfig? {
    val text = intent?.getStringExtra(EXTRA_TEXT) ?: return null
    val data = Arguments.createMap().apply { putString("text", text) }
    return HeadlessJsTaskConfig(TASK_NAME, data, TIMEOUT_MS, true)
  }

  companion object {
    /** Must match SEND_CLIPBOARD_TASK in register-send-clipboard-task.ts. */
    private const val TASK_NAME = "MexboardSendClipboard"
    private const val EXTRA_TEXT = "text"
    private const val TIMEOUT_MS = 30_000L

    fun start(context: Context, text: String) {
      val intent = Intent(context, SendClipboardTaskService::class.java)
        .putExtra(EXTRA_TEXT, text)
      // Keeps the phone awake until the task finishes, even if the screen goes off.
      HeadlessJsTaskService.acquireWakeLockNow(context)
      context.startService(intent)
    }
  }
}
