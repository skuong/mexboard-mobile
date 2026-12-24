package expo.modules.quicksend

import android.app.Service
import android.content.Context
import android.content.Intent
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.util.Log
import android.widget.Toast
import java.util.concurrent.Executors

/**
 * Sends the text the tile read, off the main thread, then says how it went.
 * A started service keeps the process alive for the request even when the
 * rest of the app is closed or paused in the background.
 */
class SendClipboardService : Service() {
  private val worker = Executors.newSingleThreadExecutor()
  private val mainThread = Handler(Looper.getMainLooper())

  override fun onBind(intent: Intent?): IBinder? = null

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    val text = intent?.getStringExtra(EXTRA_TEXT)
    if (text == null) {
      stopSelf(startId)
      return START_NOT_STICKY
    }
    worker.execute {
      val outcome = sendOrRefuse(text)
      mainThread.post {
        Toast.makeText(this, outcome.message, Toast.LENGTH_SHORT).show()
        stopSelf(startId)
      }
    }
    return START_NOT_STICKY
  }

  /** Any surprise, such as a cipher this phone lacks, ends in a toast rather than a crash. */
  private fun sendOrRefuse(text: String): SendOutcome = try {
    ClipSender(this).send(text)
  } catch (error: Exception) {
    Log.w(TAG, "Sending the clipboard failed", error)
    SendOutcome.REFUSED
  }

  override fun onDestroy() {
    worker.shutdown()
    super.onDestroy()
  }

  companion object {
    private const val TAG = "MexboardQuickSend"
    private const val EXTRA_TEXT = "text"

    fun start(context: Context, text: String) {
      context.startService(Intent(context, SendClipboardService::class.java).putExtra(EXTRA_TEXT, text))
    }
  }
}
