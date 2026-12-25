package expo.modules.quicksend.uploads

import android.content.Context
import android.os.PowerManager

/** Keeps the processor running with the screen off, but only while files are on their way. */
class UploadWakeLock(context: Context) {
  private val lock = context.getSystemService(PowerManager::class.java)
    .newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "mexboard:file-upload")
    .apply { setReferenceCounted(false) }

  /** Called again with each chunk, so the time limit only matters when an upload hangs. */
  fun keepAwake() = lock.acquire(LONGEST_CHUNK_MILLIS)

  fun letSleep() = lock.release()

  private companion object {
    const val LONGEST_CHUNK_MILLIS = 5 * 60 * 1000L
  }
}
