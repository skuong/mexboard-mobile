package expo.modules.quicksend.uploads

import android.content.Context
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.quicksend.XChaCha20Poly1305
import expo.modules.quicksend.direct.AndroidPhoneNetworks
import kotlinx.coroutines.Job
import kotlinx.coroutines.launch

class FileUploadModule : Module() {
  private var observing: Job? = null

  override fun definition() = ModuleDefinition {
    Name("FileUpload")
    Events(ON_UPLOADS_CHANGE)

    Function("isSupported") {
      XChaCha20Poly1305.isSupported
    }

    Function("isOnLocalNetwork") {
      AndroidPhoneNetworks(context()).hasLocalNetwork
    }

    Function("start") { upload: FileUploadRecord ->
      FileUploadService.start(context(), upload.toUpload())
    }

    Function("cancel") { transferId: String ->
      FileUploads.isUnderWay(transferId).also {
        FileUploads.end(transferId, FileUploadStatus.CANCELLED)
      }
    }

    Function("getUploads") {
      FileUploads.states.value.map(::describe)
    }

    Function("takeInterruptedUploads") {
      InterruptedUploads(context()).take().map { (transferId, fileCount) ->
        mapOf("transferId" to transferId, "fileCount" to fileCount)
      }
    }

    OnStartObserving {
      observing = appContext.backgroundCoroutineScope.launch {
        FileUploads.states.collect { sendEvent(ON_UPLOADS_CHANGE, mapOf("uploads" to it.map(::describe))) }
      }
    }

    OnStopObserving {
      observing?.cancel()
    }
  }

  private fun describe(upload: FileUploadState) = mapOf(
    "transferId" to upload.transferId,
    "status" to upload.status.id,
    "sentBytes" to upload.sentBytes,
    "isDirect" to upload.isDirect,
    "directOutcomes" to upload.directOutcomes.mapValues { it.value.nameInApp },
    "directProblems" to upload.directProblems.mapValues { it.value.nameInApp },
    "failure" to upload.failure?.let { mapOf("reason" to it.reason, "httpStatus" to it.httpStatus) },
  )

  private fun context(): Context = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  private companion object {
    const val ON_UPLOADS_CHANGE = "onUploadsChange"
  }
}
