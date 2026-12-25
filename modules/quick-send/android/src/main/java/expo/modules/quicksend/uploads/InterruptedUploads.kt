package expo.modules.quicksend.uploads

import android.content.Context

/**
 * Remembers which uploads are under way, by id and file count alone, so the
 * app can tell the user about one that ended because Android closed the app.
 */
class InterruptedUploads(context: Context) {
  private val preferences = context.getSharedPreferences("mexboard.file-uploads", Context.MODE_PRIVATE)

  fun remember(transferId: String, fileCount: Int) {
    preferences.edit().putInt(transferId, fileCount).apply()
  }

  fun forget(transferId: String) {
    preferences.edit().remove(transferId).apply()
  }

  /** The file count of each upload that never ended, by transfer id. Each is returned once. */
  fun take(): Map<String, Int> {
    val interrupted = preferences.all.keys.filterNot(FileUploads::isUnderWay)
      .associateWith { preferences.getInt(it, 0) }
    interrupted.keys.forEach(::forget)
    return interrupted
  }
}
