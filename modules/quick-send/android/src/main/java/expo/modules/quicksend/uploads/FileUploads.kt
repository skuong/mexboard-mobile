package expo.modules.quicksend.uploads

import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import java.util.concurrent.ConcurrentHashMap

/**
 * The files being uploaded, for the service that uploads them and for what
 * shows them: the app, the notification and the tile. Kept in memory only,
 * because an upload holds the session and the files' keys.
 */
object FileUploads {
  private val uploads = ConcurrentHashMap<String, FileUpload>()
  private val mutableStates = MutableStateFlow<List<FileUploadState>>(emptyList())

  /** Every upload since the app started, oldest first. */
  val states: StateFlow<List<FileUploadState>> = mutableStates.asStateFlow()

  fun add(upload: FileUpload) {
    uploads[upload.transferId] = upload
    val state = FileUploadState(upload.transferId, upload.files.size, upload.totalBytes, upload.target)
    mutableStates.update { it + state }
  }

  /** Hands over the upload once, so its keys are gone when it ends. */
  fun take(transferId: String): FileUpload? = uploads.remove(transferId)

  fun stateOf(transferId: String): FileUploadState = states.value.first { it.transferId == transferId }

  fun isUnderWay(transferId: String): Boolean =
    states.value.any { it.transferId == transferId && it.status.isUnderWay }

  fun end(transferId: String, status: FileUploadStatus, failure: UploadFailure? = null) =
    change(transferId) { it.copy(status = status, failure = failure) }

  /** Changes an upload that is under way. One that has ended stays as it ended. */
  fun change(transferId: String, change: (FileUploadState) -> FileUploadState) {
    mutableStates.update { states ->
      states.map { if (it.transferId == transferId && it.status.isUnderWay) change(it) else it }
    }
  }
}

/** The upload to show where there is room for one. */
fun List<FileUploadState>.firstUnderWay(): FileUploadState? = find { it.status.isUnderWay }
