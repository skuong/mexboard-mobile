package expo.modules.quicksend.uploads

import kotlinx.coroutines.currentCoroutineContext
import kotlinx.coroutines.ensureActive
import java.io.InputStream

/** Seals and uploads a transfer's files one chunk at a time, then offers them to the devices. */
class FileUploader(
  private val api: UploadApi,
  private val retry: UploadRetry,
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
        val sealed = FileChunkSealer.seal(file.key, position, encoder?.encode(plaintext) ?: plaintext)
        retry.untilDone { api.putChunk(position, sealed) }
        onChunkSent(plaintext.size)
      }
    }
  }

  private suspend fun complete(transferId: String) {
    retry.untilDone { mayBeDone ->
      try {
        api.complete(transferId)
      } catch (error: UploadRefusedException) {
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

  companion object {
    /** How much of a file goes in one sealed chunk, as in the app's file-transfer-limits.ts. */
    const val CHUNK_SIZE = 4 * 1024 * 1024

    /** An empty file still has one chunk. */
    fun countChunks(size: Long): Int = ((size + CHUNK_SIZE - 1) / CHUNK_SIZE).toInt().coerceAtLeast(1)
  }
}
