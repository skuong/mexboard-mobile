package expo.modules.quicksend.uploads

import android.annotation.TargetApi
import android.content.Context
import android.os.Build
import android.util.Log
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.launch
import kotlinx.coroutines.withTimeoutOrNull
import kotlin.time.Duration.Companion.seconds

/** Runs one upload to its end, keeping its state current and the phone awake while it sends. */
@TargetApi(Build.VERSION_CODES.P)
class FileUploadRunner(context: Context) {
  private val interruptedUploads = InterruptedUploads(context)
  private val connection = ConnectionWatcher(context)
  private val wakefulness = UploadWakeLock(context)

  /** Returns how the upload ended. */
  suspend fun run(upload: FileUpload): FileUploadState {
    val transferId = upload.transferId
    val api = HttpUploadApi(upload.server)
    interruptedUploads.remember(transferId, upload.files.size)
    try {
      wakefulness.keepAwake()
      uploadUnlessCancelled(upload, api)
      if (!FileUploads.isUnderWay(transferId)) throw UploadCancelledException()
      FileUploads.end(transferId, FileUploadStatus.SENT)
    } catch (error: UploadCancelledException) {
      cancelOnServer(api, transferId)
    } catch (error: CancellationException) {
      throw error
    } catch (error: Exception) {
      Log.w(TAG, "Uploading files failed", error)
      FileUploads.end(transferId, FileUploadStatus.FAILED, UploadFailure.of(error))
      cancelOnServer(api, transferId)
    } finally {
      wakefulness.letSleep()
      interruptedUploads.forget(transferId)
    }
    return FileUploads.stateOf(transferId)
  }

  private suspend fun uploadUnlessCancelled(upload: FileUpload, api: UploadApi) = coroutineScope {
    val uploading = async(Dispatchers.IO) { uploaderFor(upload.transferId, api).upload(upload) }
    val watching = launch {
      FileUploads.states.first { !FileUploads.isUnderWay(upload.transferId) }
      throw UploadCancelledException()
    }
    uploading.await()
    watching.cancel()
  }

  private fun uploaderFor(transferId: String, api: UploadApi): FileUploader {
    val retry = UploadRetry(pause = connection::pause) { isWaiting ->
      if (isWaiting) wakefulness.letSleep() else wakefulness.keepAwake()
      val status = if (isWaiting) FileUploadStatus.WAITING else FileUploadStatus.UPLOADING
      FileUploads.change(transferId) { it.copy(status = status) }
    }
    return FileUploader(api, retry) { plaintextBytes ->
      wakefulness.keepAwake()
      FileUploads.change(transferId) { it.copy(sentBytes = it.sentBytes + plaintextBytes) }
    }
  }

  /** Frees the account's space at once. The server does it by itself later when this fails. */
  private suspend fun cancelOnServer(api: UploadApi, transferId: String) {
    withTimeoutOrNull(10.seconds) { runCatching { api.cancel(transferId) } }
  }

  fun close() {
    connection.close()
    wakefulness.letSleep()
  }

  private class UploadCancelledException : Exception()

  private companion object {
    const val TAG = "MexboardFileUpload"
  }
}
