package expo.modules.quicksend.uploads

import java.io.FileNotFoundException
import java.io.IOException

/** `id` is the status's name in file-upload-module.ts. */
enum class FileUploadStatus(val id: String) {
  UPLOADING("uploading"),

  /** The connection is gone. The upload carries on by itself once it is back. */
  WAITING("waiting"),
  SENT("sent"),
  FAILED("failed"),
  CANCELLED("cancelled");

  val isUnderWay get() = this == UPLOADING || this == WAITING
}

/** Why an upload failed: the server's reason and HTTP status, or one of the phone's own reasons and 0. */
data class UploadFailure(val reason: String, val httpStatus: Int) {
  companion object {
    const val UNREACHABLE = "unreachable"

    /** The server answered with an error but named no reason. */
    const val UNNAMED = "unknown"

    /** Android stopped the upload, or didn't let it start because the app had left the screen. */
    const val STOPPED_BY_ANDROID = "stopped-by-android"
    const val FILE_MISSING = "file-missing"
    const val PHONE_PROBLEM = "phone-problem"

    fun of(error: Exception): UploadFailure = when (error) {
      is UploadRefusedException -> UploadFailure(error.reason, error.httpStatus)
      is FileNotFoundException -> UploadFailure(FILE_MISSING, 0)
      is IOException -> UploadFailure(UNREACHABLE, 0)
      else -> UploadFailure(PHONE_PROBLEM, 0)
    }
  }
}

data class FileUploadState(
  val transferId: String,
  val fileCount: Int,
  val totalBytes: Long,
  val target: String,
  val sentBytes: Long = 0,
  val isDirect: Boolean = false,
  val directOutcomes: Map<String, DirectOutcome> = emptyMap(),
  val status: FileUploadStatus = FileUploadStatus.UPLOADING,
  val failure: UploadFailure? = null,
) {
  val percent get() = if (totalBytes == 0L) 0 else (sentBytes * 100 / totalBytes).toInt()
}
