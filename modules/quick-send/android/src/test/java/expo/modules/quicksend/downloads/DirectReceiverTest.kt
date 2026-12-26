package expo.modules.quicksend.downloads

import expo.modules.quicksend.chunks.CHUNK_SIZE
import expo.modules.quicksend.chunks.ChunkPosition
import expo.modules.quicksend.chunks.DamagedChunkException
import expo.modules.quicksend.chunks.FileChunkCipher
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertArrayEquals
import org.junit.Assert.assertEquals
import org.junit.Assert.assertThrows
import org.junit.Rule
import org.junit.Test
import org.junit.rules.TemporaryFolder
import java.io.File
import java.io.IOException
import java.security.GeneralSecurityException

class DirectReceiverTest {
  @get:Rule val folder = TemporaryFolder()

  private val movie = ByteArray(CHUNK_SIZE + 9) { it.toByte() }
  private val computer = FakeComputer(listOf(movie, ByteArray(0)))
  private var receivedBytes = 0

  @Test
  fun savesEveryFileAndSaysSo() {
    val files = receive(movie.size.toLong(), 0)
    assertArrayEquals(movie, files[0].readBytes())
    assertEquals(0, files[1].length())
    assertEquals(listOf("0/0", "0/1", "1/0", "complete"), computer.calls)
    assertEquals(movie.size, receivedBytes)
  }

  @Test
  fun keepsTheFilesWhenTheComputerMissesTheLastAnswer() {
    computer.completeFailure = IOException("out of reach")
    assertArrayEquals(movie, receive(movie.size.toLong(), 0)[0].readBytes())
  }

  @Test
  fun failsWhenTheConnectionBreaks() {
    computer.chunkFailure = IOException("out of reach")
    assertThrows(IOException::class.java) { receive(movie.size.toLong(), 0) }
    assertEquals(listOf("0/0"), computer.calls)
  }

  @Test
  fun tellsTheComputerWhenTheUserStopsIt() {
    computer.chunkFailure = CancellationException("stopped")
    assertThrows(CancellationException::class.java) { receive(movie.size.toLong(), 0) }
    assertEquals(listOf("0/0", "decline"), computer.calls)
  }

  @Test
  fun refusesAChunkWithAnotherLengthThanDescribed() {
    assertThrows(DamagedChunkException::class.java) { receive(movie.size.toLong() - 1, 0) }
  }

  @Test
  fun refusesAChunkSealedWithAnotherKey() {
    computer.key = ByteArray(32) { 1 }
    assertThrows(GeneralSecurityException::class.java) { receive(movie.size.toLong(), 0) }
  }

  private fun receive(vararg sizes: Long): List<File> {
    val files = sizes.map { size -> FileToReceive(folder.newFile(), size, KEY, isCompressed = false) }
    runBlocking { DirectReceiver(computer) { receivedBytes += it }.receive(DirectDownload(TRANSFER_ID, files)) }
    return files.map { it.destination }
  }

  private companion object {
    val KEY = ByteArray(32)
    const val TRANSFER_ID = "t-1"
  }

  private class FakeComputer(private val contents: List<ByteArray>) : DownloadApi {
    val calls = mutableListOf<String>()
    var key = KEY
    var chunkFailure: Exception? = null
    var completeFailure: Exception? = null

    override suspend fun getChunk(position: ChunkPosition): ByteArray {
      calls += "${position.fileIndex}/${position.chunkIndex}"
      chunkFailure?.let { throw it }
      val content = contents[position.fileIndex]
      val start = position.chunkIndex * CHUNK_SIZE
      return FileChunkCipher.seal(key, position, content.copyOfRange(start, minOf(start + CHUNK_SIZE, content.size)))
    }

    override suspend fun complete() {
      calls += "complete"
      completeFailure?.let { throw it }
    }

    override suspend fun decline() {
      calls += "decline"
    }
  }
}
