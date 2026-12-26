package expo.modules.quicksend.downloads

import expo.modules.quicksend.chunks.CHUNK_SIZE
import expo.modules.quicksend.chunks.ChunkPosition
import expo.modules.quicksend.chunks.DamagedChunkException
import expo.modules.quicksend.chunks.FileChunkCipher
import expo.modules.quicksend.chunks.countChunks
import expo.modules.quicksend.chunks.decodeChunk
import expo.modules.quicksend.http.RequestRefusedException
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.NonCancellable
import kotlinx.coroutines.flow.buffer
import kotlinx.coroutines.flow.flow
import kotlinx.coroutines.withContext
import kotlinx.coroutines.withTimeoutOrNull
import java.io.IOException
import kotlin.time.Duration.Companion.seconds

/** Fetches, opens and saves the files a computer offers. */
class DirectReceiver(
  private val computer: DownloadApi,
  private val onReceived: (plaintextBytes: Int) -> Unit,
) {
  suspend fun receive(download: DirectDownload) {
    try {
      download.files.forEachIndexed { fileIndex, file -> receiveFile(download.transferId, fileIndex, file) }
    } catch (error: CancellationException) {
      decline()
      throw error
    }
    reportReceived()
  }

  private suspend fun receiveFile(transferId: String, fileIndex: Int, file: FileToReceive) {
    file.destination.outputStream().use { output ->
      // Buffered, so the next chunk arrives while this one is opened and saved.
      sealedChunks(transferId, fileIndex, file).buffer(1).collect { (position, sealed) ->
        val plaintext = open(file, position, sealed)
        output.write(plaintext)
        onReceived(plaintext.size)
      }
    }
  }

  private fun sealedChunks(transferId: String, fileIndex: Int, file: FileToReceive) = flow {
    val chunkCount = countChunks(file.size)
    for (chunkIndex in 0 until chunkCount) {
      val position = ChunkPosition(transferId, fileIndex, chunkIndex, isLastChunk = chunkIndex == chunkCount - 1)
      emit(position to computer.getChunk(position))
    }
  }

  private fun open(file: FileToReceive, position: ChunkPosition, sealed: ByteArray): ByteArray {
    val expectedLength = minOf(CHUNK_SIZE.toLong(), file.size - position.chunkIndex.toLong() * CHUNK_SIZE).toInt()
    val opened = FileChunkCipher.open(file.key, position, sealed)
    val plaintext = if (file.isCompressed) decodeChunk(opened, expectedLength) else opened
    if (plaintext.size != expectedLength) throw DamagedChunkException()
    return plaintext
  }

  /** The files are saved by now. If the computer misses this, the app tells the server when it offers them again. */
  private suspend fun reportReceived() {
    try {
      computer.complete()
    } catch (_: IOException) {
    } catch (_: RequestRefusedException) {
    }
  }

  private suspend fun decline() = withContext(NonCancellable) {
    withTimeoutOrNull(2.seconds) { runCatching { computer.decline() } }
  }
}
