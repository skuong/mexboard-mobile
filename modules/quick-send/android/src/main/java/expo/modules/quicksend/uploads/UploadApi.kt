package expo.modules.quicksend.uploads

import expo.modules.quicksend.chunks.ChunkPosition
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
