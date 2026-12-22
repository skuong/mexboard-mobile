package expo.modules.quicksend

import android.app.Activity
import android.content.ClipboardManager
import android.os.Bundle
import android.view.View
import android.widget.Toast

/**
 * Android 10 and later lets an app read the clipboard only while one of its
 * windows has focus. This see-through activity takes focus for a moment,
 * reads the clipboard, hands the text to [SendClipboardTaskService] and closes.
 */
class SendClipboardActivity : Activity() {
  private var hasRead = false

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    // A window needs some content to be given focus.
    setContentView(View(this))
  }

  override fun onWindowFocusChanged(hasFocus: Boolean) {
    super.onWindowFocusChanged(hasFocus)
    if (!hasFocus || hasRead) return
    hasRead = true

    val text = readClipboardText()
    if (text.isNullOrBlank()) {
      Toast.makeText(this, R.string.quick_send_clipboard_empty, Toast.LENGTH_SHORT).show()
    } else {
      SendClipboardTaskService.start(this, text)
    }
    finish()
    @Suppress("DEPRECATION")
    overridePendingTransition(0, 0)
  }

  private fun readClipboardText(): String? {
    val clipboard = getSystemService(ClipboardManager::class.java) ?: return null
    val clip = clipboard.primaryClip ?: return null
    if (clip.itemCount == 0) return null
    return clip.getItemAt(0).coerceToText(this)?.toString()
  }
}
