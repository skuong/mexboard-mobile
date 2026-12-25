package expo.modules.quicksend.uploads

import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Assert.assertThrows
import org.junit.Rule
import org.junit.Test
import org.junit.rules.TemporaryFolder
import java.io.IOException

class FileUploaderTest {
  @get:Rule val folder = TemporaryFolder()

  private val api = FakeUploadApi()
  private var sentBytes = 0
  private val uploader = FileUploader(
    api,
    UploadRetry(pause = {}, onWaitingChange = {}),
    onChunkSent = { sentBytes += it },
  )

  @Test
  fun uploadsEveryChunkInOrderThenOffersTheFiles() = runBlocking {
    val bigFile = fileOf(FileUploader.CHUNK_SIZE + 5)
    uploader.upload(uploadOf(bigFile, fileOf(0)))

    assertEquals(listOf("0/0 false", "0/1 true", "1/0 true", "complete"), api.calls)
    assertEquals(FileUploader.CHUNK_SIZE + 5, sentBytes)
    assertEquals(listOf(FileUploader.CHUNK_SIZE + 40, 45, 40), api.sealedSizes)
  }

  @Test
  fun sendsTheSameChunkAgainAfterTheConnectionDrops() = runBlocking {
    api.failures += IOException("offline")
    uploader.upload(uploadOf(fileOf(10)))
    assertEquals(listOf("0/0 true", "0/0 true", "complete"), api.calls)
    assertEquals(10, sentBytes)
  }

  @Test
  fun countsAsSentWhenOnlyTheLastAnswerGotLost() = runBlocking {
    api.completeFailures += listOf(IOException("offline"), UploadRefusedException("not-found", 404))
    uploader.upload(uploadOf(fileOf(10)))
    assertEquals(listOf("0/0 true", "complete", "complete"), api.calls)
  }

  @Test
  fun failsWhenTheServerNeverHadTheTransfer() {
    api.completeFailures += UploadRefusedException("not-found", 404)
    assertThrows(UploadRefusedException::class.java) {
      runBlocking { uploader.upload(uploadOf(fileOf(10))) }
    }
  }

  private fun fileOf(size: Int) =
    FileToUpload(folder.newFile().apply { writeBytes(ByteArray(size)) }, size.toLong(), ByteArray(32), isCompressed = false)

  private fun uploadOf(vararg files: FileToUpload) =
    FileUpload("t-1", UploadServer("https://example.com", "token", "phone"), files.toList(), "all your devices")
}

/** Records what was uploaded, and fails the calls it is told to. */
private class FakeUploadApi : UploadApi {
  val calls = mutableListOf<String>()
  val sealedSizes = mutableListOf<Int>()
  val failures = ArrayDeque<Exception>()
  val completeFailures = ArrayDeque<Exception>()

  override suspend fun putChunk(position: ChunkPosition, sealedChunk: ByteArray) {
    calls += "${position.fileIndex}/${position.chunkIndex} ${position.isLastChunk}"
    failures.removeFirstOrNull()?.let { throw it }
    sealedSizes += sealedChunk.size
  }

  override suspend fun complete(transferId: String) {
    calls += "complete"
    completeFailures.removeFirstOrNull()?.let { throw it }
  }

  override suspend fun cancel(transferId: String) = Unit
}
