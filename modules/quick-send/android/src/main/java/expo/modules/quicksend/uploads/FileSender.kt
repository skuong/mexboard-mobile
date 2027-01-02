package expo.modules.quicksend.uploads

import expo.modules.quicksend.direct.ComputerUnreachableException
import expo.modules.quicksend.direct.DirectEndpoint
import expo.modules.quicksend.direct.DirectProblem
import expo.modules.quicksend.http.RequestRefusedException
import kotlinx.coroutines.NonCancellable
import kotlinx.coroutines.withContext
import kotlinx.coroutines.withTimeoutOrNull
import kotlin.time.Duration.Companion.seconds
import java.io.FileNotFoundException
import java.io.IOException

interface SendProgress {
  fun onStart(isDirect: Boolean)
  fun onChunkSent(plaintextBytes: Int)
  fun onDirectOutcome(deviceId: String, outcome: DirectOutcome)
  fun onDirectProblem(deviceId: String, problem: DirectProblem)
}

enum class DirectOutcome(val nameInApp: String) { RECEIVED("received"), DECLINED("declined") }

class FileSender(
  private val server: ServerUploadApi,
  private val serverRetry: RetryPolicy,
  private val progress: SendProgress,
  private val connect: suspend (DirectEndpoint) -> UploadApi,
) {
  suspend fun send(upload: FileUpload) {
    val failedEndpoints = upload.directEndpoints.filterNot { trySendingDirectly(upload, it) }
    val serverDeviceIds = upload.serverDeviceIds + failedEndpoints.map { it.deviceId }
    if (serverDeviceIds.isNotEmpty()) sendThroughServer(upload, serverDeviceIds)
  }

  private suspend fun sendThroughServer(upload: FileUpload, deviceIds: List<String>) {
    progress.onStart(isDirect = false)
    server.create(upload, deviceIds)
    FileUploader(server, serverRetry, progress::onChunkSent).upload(upload)
  }

  private suspend fun trySendingDirectly(upload: FileUpload, endpoint: DirectEndpoint): Boolean {
    val computer = try {
      connect(endpoint)
    } catch (error: ComputerUnreachableException) {
      progress.onDirectProblem(endpoint.deviceId, error.problem)
      return false
    }
    progress.onStart(isDirect = true)
    val outcome = try {
      FileUploader(computer, SingleTry, progress::onChunkSent).upload(upload)
      DirectOutcome.RECEIVED
    } catch (error: RequestRefusedException) {
      if (error.reason != DirectUploadApi.DECLINED) return false
      DirectOutcome.DECLINED
    } catch (error: Exception) {
      val isConnectionLost = error is IOException && error !is FileNotFoundException
      if (isConnectionLost) {
        progress.onDirectProblem(endpoint.deviceId, DirectProblem.BROKEN_OFF)
        return false
      }
      cancelOn(computer, upload.transferId)
      throw error
    }
    progress.onDirectOutcome(endpoint.deviceId, outcome)
    return true
  }

  private suspend fun cancelOn(computer: UploadApi, transferId: String) = withContext(NonCancellable) {
    withTimeoutOrNull(2.seconds) { runCatching { computer.cancel(transferId) } }
  }
}
