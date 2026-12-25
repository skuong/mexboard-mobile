package expo.modules.quicksend.uploads

import android.annotation.TargetApi
import android.app.ActivityManager
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.graphics.drawable.Icon
import android.os.Build
import android.text.format.Formatter
import expo.modules.quicksend.R
import expo.modules.quicksend.SendSheetLink

/**
 * What an upload shows outside the app. Files are counted and never named,
 * because a notification can be read on the lock screen.
 */
@TargetApi(Build.VERSION_CODES.P)
class FileUploadNotifications(private val context: Context) {
  private val manager = context.getSystemService(NotificationManager::class.java)
  private val openSendSheet = PendingIntent.getActivity(
    context,
    0,
    SendSheetLink.intent(context, SendSheetLink.Tab.FILES),
    PendingIntent.FLAG_IMMUTABLE,
  )

  init {
    val name = context.getString(R.string.file_upload_channel)
    manager.createNotificationChannel(NotificationChannel(CHANNEL_ID, name, NotificationManager.IMPORTANCE_LOW))
  }

  fun showProgress(upload: FileUploadState) = manager.notify(PROGRESS_ID, progressOf(upload))

  fun progressOf(upload: FileUploadState): Notification = builder()
    .setContentTitle(count(R.plurals.file_upload_title, upload))
    .setContentText(if (upload.status == FileUploadStatus.WAITING) context.getString(R.string.file_upload_waiting) else describeBytes(upload))
    .setProgress(100, upload.percent, upload.sentBytes == 0L)
    .setOngoing(true)
    .setOnlyAlertOnce(true)
    .addAction(cancelAction(upload.transferId))
    .apply { if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) showAtOnce() }
    .build()

  /** Says how an upload ended, unless the app is on screen and says so itself. */
  fun showResult(upload: FileUploadState) {
    if (isAppOnScreen()) return
    val notification = when (upload.status) {
      FileUploadStatus.SENT -> builder().setContentTitle(count(R.plurals.file_upload_sent, upload))
      FileUploadStatus.FAILED -> builder()
        .setContentTitle(count(R.plurals.file_upload_failed, upload))
        .setContentText(context.getString(R.string.file_upload_failed_hint))
      else -> return
    }
    manager.notify(upload.transferId, RESULT_ID, notification.setAutoCancel(true).build())
  }

  private fun builder() = Notification.Builder(context, CHANNEL_ID)
    .setSmallIcon(R.drawable.send_files_tile_icon)
    .setContentIntent(openSendSheet)

  private fun count(plural: Int, upload: FileUploadState): String =
    context.resources.getQuantityString(plural, upload.fileCount, upload.fileCount, upload.target)

  private fun describeBytes(upload: FileUploadState): String = context.getString(
    R.string.file_upload_progress,
    Formatter.formatShortFileSize(context, upload.sentBytes),
    Formatter.formatShortFileSize(context, upload.totalBytes),
  )

  private fun cancelAction(transferId: String): Notification.Action {
    val intent = FileUploadService.cancelIntent(context, transferId)
    val pendingIntent = PendingIntent.getService(
      context,
      0,
      intent,
      PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
    )
    val icon = Icon.createWithResource(context, R.drawable.send_files_tile_icon)
    return Notification.Action.Builder(icon, context.getString(R.string.file_upload_cancel), pendingIntent).build()
  }

  /** Android 12 and later would otherwise hold the notification back for 10 seconds. */
  @TargetApi(Build.VERSION_CODES.S)
  private fun Notification.Builder.showAtOnce() =
    setForegroundServiceBehavior(Notification.FOREGROUND_SERVICE_IMMEDIATE)

  private fun isAppOnScreen(): Boolean {
    val process = ActivityManager.RunningAppProcessInfo().also(ActivityManager::getMyMemoryState)
    return process.importance == ActivityManager.RunningAppProcessInfo.IMPORTANCE_FOREGROUND
  }

  companion object {
    const val PROGRESS_ID = 4101
    private const val RESULT_ID = 4102
    private const val CHANNEL_ID = "file-uploads"
  }
}
