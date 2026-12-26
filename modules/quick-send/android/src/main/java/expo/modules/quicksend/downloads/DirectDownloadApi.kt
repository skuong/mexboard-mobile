package expo.modules.quicksend.downloads

import expo.modules.quicksend.chunks.ChunkPosition
import expo.modules.quicksend.direct.DirectConnection
import expo.modules.quicksend.http.jsonBody

interface DownloadApi {
  suspend fun getChunk(position: ChunkPosition): ByteArray

  suspend fun complete()

  /** Tells the computer that the user doesn't want the files. */
  suspend fun decline()
}

class DirectDownloadApi(private val computer: DirectConnection) : DownloadApi {
  override suspend fun getChunk(position: ChunkPosition): ByteArray =
    computer.send("/files/${position.fileIndex}/chunks/${position.chunkIndex}")

  override suspend fun complete() {
    computer.send("/complete") { post(jsonBody()) }
  }

  override suspend fun decline() {
    computer.send("/transfer") { delete() }
  }
}
