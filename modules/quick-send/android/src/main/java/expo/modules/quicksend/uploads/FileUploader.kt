package expo.modules.quicksend.uploads

import expo.modules.quicksend.chunks.CHUNK_SIZE
import expo.modules.quicksend.chunks.ChunkPosition
import expo.modules.quicksend.chunks.FileChunkCipher
import expo.modules.quicksend.chunks.FileChunkEncoder
import expo.modules.quicksend.chunks.countChunks
import expo.modules.quicksend.http.RequestRefusedException
import kotlinx.coroutines.currentCoroutineContext
import kotlinx.coroutines.ensureActive
import java.io.InputStream

class FileUploader(
  private val api: UploadApi,
  private val retry: RetryPolicy,
  private val onChunkSent: (plaintextBytes: Int) -> Unit,
) {
  suspend fun upload(upload: FileUpload) {
    upload.files.forEachIndexed { fileIndex, file -> uploadFile(upload.transferId, fileIndex, file) }
    complete(upload.transferId)
  }

  private suspend fun uploadFile(transferId: String, fileIndex: Int, file: FileToUpload) {
    val chunkCount = countChunks(file.size)
    val encoder = if (file.isCompressed) FileChunkEncoder() else null
    file.file.inputStream().use { input ->
      for (chunkIndex in 0 until chunkCount) {
        currentCoroutineContext().ensureActive()
        val plaintext = input.readChunk()
        val position = ChunkPosition(transferId, fileIndex, chunkIndex, isLastChunk = chunkIndex == chunkCount - 1)
        val sealed = FileChunkCipher.seal(file.key, position, encoder?.encode(plaintext) ?: plaintext)
        retry.untilDone { api.putChunk(position, sealed) }
        onChunkSent(plaintext.size)
      }
    }
  }

  private suspend fun complete(transferId: String) {
    retry.untilDone { mayBeDone ->
      try {
        api.complete(transferId)
      } catch (error: RequestRefusedException) {
        // The answer to an earlier try got lost, and every device has already fetched the files.
        if (!mayBeDone || error.httpStatus != 404) throw error
      }
    }
  }

  private fun InputStream.readChunk(): ByteArray {
    val chunk = ByteArray(CHUNK_SIZE)
    var length = 0
    while (length < CHUNK_SIZE) {
      val count = read(chunk, length, CHUNK_SIZE - length)
      if (count == -1) break
      length += count
    }
    return chunk.copyOf(length)
  }
}
