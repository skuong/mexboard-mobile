package expo.modules.quicksend.uploads

import android.annotation.TargetApi
import android.content.Context
import android.os.Build
import android.util.Log
import expo.modules.quicksend.direct.AndroidPhoneNetworks
import expo.modules.quicksend.direct.DirectProblem
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.launch
import kotlinx.coroutines.withTimeoutOrNull
import kotlin.time.Duration.Companion.seconds

@TargetApi(Build.VERSION_CODES.P)
class FileUploadRunner(private val context: Context) {
  private val interruptedUploads = InterruptedUploads(context)
  private val connection = ConnectionWatcher(context)
  private val wakefulness = UploadWakeLock(context)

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

  private suspend fun uploadUnlessCancelled(upload: FileUpload, api: ServerUploadApi) = coroutineScope {
    val uploading = async(Dispatchers.IO) { senderFor(upload.transferId, api).send(upload) }
    val watching = launch {
      FileUploads.states.first { !FileUploads.isUnderWay(upload.transferId) }
      throw UploadCancelledException()
    }
    uploading.await()
    watching.cancel()
  }

  private fun senderFor(transferId: String, api: ServerUploadApi): FileSender {
    val retry = UploadRetry(pause = connection::pause) { isWaiting ->
      if (isWaiting) wakefulness.letSleep() else wakefulness.keepAwake()
      val status = if (isWaiting) FileUploadStatus.WAITING else FileUploadStatus.UPLOADING
      FileUploads.change(transferId) { it.copy(status = status) }
    }
    return FileSender(api, retry, ShownProgress(transferId)) { endpoint ->
      DirectUploadApi.connect(endpoint, AndroidPhoneNetworks(context))
    }
  }

  private inner class ShownProgress(private val transferId: String) : SendProgress {
    override fun onStart(isDirect: Boolean) =
      FileUploads.change(transferId) { it.copy(isDirect = isDirect, sentBytes = 0) }

    override fun onChunkSent(plaintextBytes: Int) {
      wakefulness.keepAwake()
      FileUploads.change(transferId) { it.copy(sentBytes = it.sentBytes + plaintextBytes) }
    }

    override fun onDirectOutcome(deviceId: String, outcome: DirectOutcome) =
      FileUploads.change(transferId) { it.copy(directOutcomes = it.directOutcomes + (deviceId to outcome)) }

    override fun onDirectProblem(deviceId: String, problem: DirectProblem) =
      FileUploads.change(transferId) { it.copy(directProblems = it.directProblems + (deviceId to problem)) }
  }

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
