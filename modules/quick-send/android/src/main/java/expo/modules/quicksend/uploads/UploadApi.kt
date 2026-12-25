package expo.modules.quicksend.uploads

import java.io.IOException

/** The server's part of an upload. Every call throws [IOException] when no answer comes. */
interface UploadApi {
  suspend fun putChunk(position: ChunkPosition, sealedChunk: ByteArray)

  /** Offers the uploaded files to the chosen devices. */
  suspend fun complete(transferId: String)

  /** Removes the files that were uploaded so far. */
  suspend fun cancel(transferId: String)
}

/** The server answered and said no. */
class UploadRefusedException(val reason: String, val httpStatus: Int) :
  Exception("The server refused the upload with $httpStatus: $reason") {
  /** Too many requests, or a problem on the server that may pass. */
  val mayPass get() = httpStatus == 429 || httpStatus >= 500
}
