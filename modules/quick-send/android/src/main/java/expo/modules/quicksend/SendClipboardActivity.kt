package expo.modules.quicksend

import android.app.Activity
import android.content.ClipboardManager
import android.os.Bundle
import android.view.View
import android.widget.Toast

/**
 * Android 10 and later lets an app read the clipboard only while one of its
 * windows has focus. This see-through activity takes focus for a moment,
 * reads the clipboard, hands the text to [SendClipboardService] and closes.
 * While signed out it opens the app's Send sheet with the text instead, which
 * asks to sign in.
 */
class SendClipboardActivity : Activity() {
  private var hasRead = false
  private lateinit var content: View
  private val giveUpWaitingForFocus = Runnable {
    if (!hasRead) closeWithMessage(R.string.quick_send_clipboard_unreadable)
  }

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    // A window needs some content to be given focus.
    content = View(this)
    setContentView(content)
  }

  override fun onResume() {
    super.onResume()
    // Without focus the clipboard can't be read, and an invisible activity left waiting would
    // keep later taps from opening a fresh one.
    content.postDelayed(giveUpWaitingForFocus, FOCUS_WAIT_MILLIS)
  }

  override fun onPause() {
    content.removeCallbacks(giveUpWaitingForFocus)
    super.onPause()
  }

  override fun onWindowFocusChanged(hasFocus: Boolean) {
    super.onWindowFocusChanged(hasFocus)
    if (!hasFocus || hasRead) return
    hasRead = true

    val text = readClipboardText()
    if (text.isNullOrBlank()) {
      closeWithMessage(R.string.quick_send_clipboard_empty)
      return
    }
    val isSignedIn = TileSendConfigStore(this).isSaved()
    if (isSignedIn) SendClipboardService.start(this, text) else SendSheetText.openSheetWith(this, text)
    close()
  }

  private fun readClipboardText(): String? {
    val clipboard = getSystemService(ClipboardManager::class.java) ?: return null
    val clip = clipboard.primaryClip ?: return null
    if (clip.itemCount == 0) return null
    return clip.getItemAt(0).coerceToText(this)?.toString()
  }

  private fun closeWithMessage(message: Int) {
    Toast.makeText(this, message, Toast.LENGTH_SHORT).show()
    close()
  }

  private fun close() {
    finish()
    @Suppress("DEPRECATION")
    overridePendingTransition(0, 0)
  }

  private companion object {
    const val FOCUS_WAIT_MILLIS = 3_000L
  }
}
