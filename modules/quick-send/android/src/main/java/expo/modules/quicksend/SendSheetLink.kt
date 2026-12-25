package expo.modules.quicksend

import android.content.Context
import android.content.Intent
import android.net.Uri

/** Opens the app's Send sheet, the same way a mexboard:// link does. */
object SendSheetLink {
  enum class Tab(val kind: String) { TEXT("text"), FILES("files") }

  fun intent(context: Context, tab: Tab): Intent {
    val link = Uri.Builder()
      .scheme("mexboard")
      .authority("send")
      .appendQueryParameter("kind", tab.kind)
      // Tells one tap from the next, so a sheet that is already open still notices the tap.
      .appendQueryParameter("tap", System.currentTimeMillis().toString())
      .build()
    return Intent(Intent.ACTION_VIEW, link)
      .setPackage(context.packageName)
      .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
  }
}
