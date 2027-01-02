package expo.modules.quicksend.uploads

import expo.modules.quicksend.direct.DirectProblem
import expo.modules.quicksend.http.RequestRefusedException
import java.io.FileNotFoundException
import java.io.IOException

enum class FileUploadStatus(val id: String) {
  UPLOADING("uploading"),

  WAITING("waiting"),
  SENT("sent"),
  FAILED("failed"),
  CANCELLED("cancelled");

  val isUnderWay get() = this == UPLOADING || this == WAITING
}

data class UploadFailure(val reason: String, val httpStatus: Int) {
  companion object {
    const val UNREACHABLE = "unreachable"

    const val STOPPED_BY_ANDROID = "stopped-by-android"
    const val FILE_MISSING = "file-missing"
    const val PHONE_PROBLEM = "phone-problem"

    fun of(error: Exception): UploadFailure = when (error) {
      is RequestRefusedException -> UploadFailure(error.reason, error.httpStatus)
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
  val directProblems: Map<String, DirectProblem> = emptyMap(),
  val status: FileUploadStatus = FileUploadStatus.UPLOADING,
  val failure: UploadFailure? = null,
) {
  val percent get() = if (totalBytes == 0L) 0 else (sentBytes * 100 / totalBytes).toInt()
}
