package expo.modules.quicksend.uploads

import expo.modules.quicksend.chunks.ChunkPosition
import expo.modules.quicksend.direct.DirectConnection
import expo.modules.quicksend.direct.DirectEndpoint
import expo.modules.quicksend.direct.PhoneNetworks
import expo.modules.quicksend.http.binaryBody
import expo.modules.quicksend.http.jsonBody

class DirectUploadApi(private val computer: DirectConnection) : UploadApi {
  override suspend fun putChunk(position: ChunkPosition, sealedChunk: ByteArray) {
    computer.send("/files/${position.fileIndex}/chunks/${position.chunkIndex}") { put(binaryBody(sealedChunk)) }
  }

  override suspend fun complete(transferId: String) {
    computer.send("/complete") { post(jsonBody()) }
  }

  override suspend fun cancel(transferId: String) {
    computer.send("/transfer") { delete() }
  }

  companion object {
    const val DECLINED = "declined"

    suspend fun connect(endpoint: DirectEndpoint, networks: PhoneNetworks): DirectUploadApi? =
      DirectConnection.open(endpoint, networks)?.let(::DirectUploadApi)
  }
}
