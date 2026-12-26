package expo.modules.quicksend.uploads

import java.io.IOException

interface UploadApi {
  suspend fun putChunk(position: ChunkPosition, sealedChunk: ByteArray)

  suspend fun complete(transferId: String)

  /** Removes the files that were uploaded so far. */
  suspend fun cancel(transferId: String)
}

interface ServerUploadApi : UploadApi {
  suspend fun create(upload: FileUpload, toDeviceIds: List<String>)
}

class UploadRefusedException(val reason: String, val httpStatus: Int) :
  Exception("The upload was refused with $httpStatus: $reason") {
  /** Too many requests, or a problem on the server that may pass. */
  val mayPass get() = httpStatus == 429 || httpStatus >= 500
}
