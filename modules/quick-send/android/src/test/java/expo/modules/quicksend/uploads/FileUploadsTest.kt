package expo.modules.quicksend.uploads

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test
import java.io.File

class FileUploadsTest {
  private val file = fileToUpload(File("photo.jpg"), 200)

  private fun add(transferId: String) = FileUploads.add(
    uploadOf(file, transferId = transferId)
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
