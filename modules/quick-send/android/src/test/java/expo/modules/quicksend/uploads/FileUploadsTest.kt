package expo.modules.quicksend.uploads

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test
import java.io.File

class FileUploadsTest {
  private val file = FileToUpload(File("photo.jpg"), 200, ByteArray(32), isCompressed = false)

  private fun add(transferId: String) = FileUploads.add(
    FileUpload(transferId, UploadServer("https://example.com", "token", "phone"), listOf(file), "all your devices")
  )

  @Test
  fun countsProgressWhileAnUploadIsUnderWay() {
    add("progress")
    FileUploads.change("progress") { it.copy(sentBytes = 84) }
    assertEquals(42, FileUploads.stateOf("progress").percent)
  }

  @Test
  fun keepsAnUploadTheWayItEnded() {
    add("ended")
    FileUploads.end("ended", FileUploadStatus.CANCELLED)
    FileUploads.end("ended", FileUploadStatus.SENT)
    assertEquals(FileUploadStatus.CANCELLED, FileUploads.stateOf("ended").status)
  }

  @Test
  fun handsOverAnUploadOnce() {
    add("taken")
    assertEquals("taken", FileUploads.take("taken")?.transferId)
    assertNull(FileUploads.take("taken"))
  }
}
