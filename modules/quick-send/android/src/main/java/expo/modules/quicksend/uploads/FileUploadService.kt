package expo.modules.quicksend.uploads

import android.annotation.TargetApi
import android.app.Service
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.IBinder
import kotlinx.coroutines.MainScope
import kotlinx.coroutines.cancel
import kotlinx.coroutines.flow.mapNotNull
import kotlinx.coroutines.launch
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock

/**
 * Keeps uploads going after the user leaves the app. It runs as a foreground
 * service without the app's JavaScript, which Android pauses in the
 * background. Uploads run one after another, in the order they were started.
 */
@TargetApi(Build.VERSION_CODES.P)
class FileUploadService : Service() {
  private val scope = MainScope()
  private val turns = Mutex()
  private val notifications by lazy { FileUploadNotifications(this) }
  private val runner by lazy { FileUploadRunner(this) }
  private var unfinishedCount = 0
  private var lastStartId = 0

  override fun onBind(intent: Intent?): IBinder? = null

  override fun onCreate() {
    super.onCreate()
    scope.launch {
      FileUploads.states.mapNotNull { it.firstUnderWay() }.collect(notifications::showProgress)
    }
  }

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    lastStartId = startId
    val transferId = intent?.getStringExtra(EXTRA_TRANSFER_ID)
    if (transferId != null) {
      if (intent.action == ACTION_CANCEL) FileUploads.end(transferId, FileUploadStatus.CANCELLED)
      else startUpload(transferId)
    }
    stopWhenFinished()
    return START_NOT_STICKY
  }

  private fun startUpload(transferId: String) {
    val upload = FileUploads.take(transferId) ?: return
    unfinishedCount++
    showInForeground(FileUploads.states.value.firstUnderWay() ?: FileUploads.stateOf(transferId))
    scope.launch {
      val end = turns.withLock { runner.run(upload) }
      notifications.showResult(end)
      unfinishedCount--
      stopWhenFinished()
    }
  }

  private fun showInForeground(upload: FileUploadState) {
    val notification = notifications.progressOf(upload)
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
      startForeground(
        FileUploadNotifications.PROGRESS_ID,
        notification,
        ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC,
      )
    } else {
      startForeground(FileUploadNotifications.PROGRESS_ID, notification)
    }
  }

  private fun stopWhenFinished() {
    // Naming the last start keeps the service alive for one that is still on its way here.
    if (unfinishedCount == 0) stopSelfResult(lastStartId)
  }

  /** Android 15 and later allow 6 hours a day, which is also how long the server keeps an upload. */
  override fun onTimeout(startId: Int, fgsType: Int) = stopSelf()

  override fun onDestroy() {
    scope.cancel()
    runner.close()
    failUnfinishedUploads()
    super.onDestroy()
  }

  private fun failUnfinishedUploads() {
    FileUploads.states.value.filter { it.status.isUnderWay }.forEach { (transferId) ->
      FileUploads.end(transferId, FileUploadStatus.FAILED, STOPPED_BY_ANDROID)
      notifications.showResult(FileUploads.stateOf(transferId))
    }
  }

  companion object {
    private const val ACTION_CANCEL = "expo.modules.quicksend.CANCEL_UPLOAD"
    private const val EXTRA_TRANSFER_ID = "transferId"
    private val STOPPED_BY_ANDROID = UploadFailure(UploadFailure.STOPPED_BY_ANDROID, 0)

    /** Starts an upload while the app is on screen. How it goes shows in [FileUploads]. */
    fun start(context: Context, upload: FileUpload) {
      FileUploads.add(upload)
      try {
        context.startForegroundService(intentFor(context, upload.transferId))
      } catch (error: IllegalStateException) {
        // The user left the app just before, and Android no longer allows it.
        FileUploads.take(upload.transferId)
        FileUploads.end(upload.transferId, FileUploadStatus.FAILED, STOPPED_BY_ANDROID)
      }
    }

    fun cancelIntent(context: Context, transferId: String): Intent =
      intentFor(context, transferId).setAction(ACTION_CANCEL)

    private fun intentFor(context: Context, transferId: String) =
      Intent(context, FileUploadService::class.java).putExtra(EXTRA_TRANSFER_ID, transferId)
  }
}
