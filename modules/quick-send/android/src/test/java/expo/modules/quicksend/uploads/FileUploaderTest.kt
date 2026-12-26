package expo.modules.quicksend.uploads

import expo.modules.quicksend.chunks.CHUNK_SIZE
import expo.modules.quicksend.http.RequestRefusedException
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
  fun uploadsEveryChunkInOrderThenSaysTheyAreComplete() = runBlocking {
    val bigFile = folder.fileOf(CHUNK_SIZE + 5)
    uploader.upload(uploadOf(bigFile, folder.fileOf(0)))

    assertEquals(listOf("0/0 false", "0/1 true", "1/0 true", "complete"), api.calls)
    assertEquals(CHUNK_SIZE + 5, sentBytes)
    assertEquals(listOf(CHUNK_SIZE + 40, 45, 40), api.sealedSizes)
  }

  @Test
  fun sendsTheSameChunkAgainAfterTheConnectionDrops() = runBlocking {
    api.failures += IOException("offline")
    uploader.upload(uploadOf(folder.fileOf(10)))
    assertEquals(listOf("0/0 true", "0/0 true", "complete"), api.calls)
    assertEquals(10, sentBytes)
  }

  @Test
  fun countsAsSentWhenOnlyTheLastAnswerGotLost() = runBlocking {
    api.completeFailures += listOf(IOException("offline"), RequestRefusedException("not-found", 404))
    uploader.upload(uploadOf(folder.fileOf(10)))
    assertEquals(listOf("0/0 true", "complete", "complete"), api.calls)
  }

  @Test
  fun failsWhenTheServerNeverHadTheTransfer() {
    api.completeFailures += RequestRefusedException("not-found", 404)
    assertThrows(RequestRefusedException::class.java) {
      runBlocking { uploader.upload(uploadOf(folder.fileOf(10))) }
    }
  }
}
