package expo.modules.quicksend.uploads

import org.junit.Assert.assertArrayEquals
import org.junit.Assert.assertEquals
import org.junit.Test

class FileChunkEncoderTest {
  private val chunk = ByteArray(100) { 7 }

  @Test
  fun marksAChunkThatShrankAsCompressed() {
    val encoder = FileChunkEncoder(compress = { ByteArray(10) { 9 } })
    assertArrayEquals(byteArrayOf(1) + ByteArray(10) { 9 }, encoder.encode(chunk))
  }

  @Test
  fun sendsAChunkThatDidNotShrinkAsItIs() {
    val encoder = FileChunkEncoder(compress = { it + it })
    assertArrayEquals(byteArrayOf(0) + chunk, encoder.encode(chunk))
  }

  @Test
  fun stopsTryingWhenTheFirstChunkBarelyShrinks() {
    var tryCount = 0
    val encoder = FileChunkEncoder(compress = { tryCount++; it.copyOf(97) })
    encoder.encode(chunk)
    assertArrayEquals(byteArrayOf(0) + chunk, encoder.encode(chunk))
    assertEquals(1, tryCount)
  }
}
