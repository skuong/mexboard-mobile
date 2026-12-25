package expo.modules.quicksend

import android.app.Activity
import java.util.concurrent.atomic.AtomicReference

/**
 * Hands text from the tile to the app's Send sheet. The text stays in this
 * process and out of the link, which Android can log and which can't hold a
 * long clip.
 */
object SendSheetText {
  private val waitingText = AtomicReference<String?>(null)

  fun openSheetWith(activity: Activity, text: String) {
    waitingText.set(text)
    activity.startActivity(SendSheetLink.intent(activity, SendSheetLink.Tab.TEXT))
  }

  /** Returns the text once, so that a sheet opened later starts empty. */
  fun take(): String? = waitingText.getAndSet(null)
}
