package expo.modules.quicksend.chunks

import org.junit.Assert.assertArrayEquals
import org.junit.Assert.assertThrows
import org.junit.Test

class DecodeChunkTest {
  private val chunk = ByteArray(100) { 7 }

  @Test
  fun readsWhatTheEncoderWrote() {
    val compressing = FileChunkEncoder(compress = { byteArrayOf(9) })
    val decoded = decodeChunk(compressing.encode(chunk), chunk.size) { compressed, length ->
      assertArrayEquals(byteArrayOf(9), compressed)
      ByteArray(length) { 7 }
    }
    assertArrayEquals(chunk, decoded)

    val notShrinking = FileChunkEncoder(compress = { it + it })
    assertArrayEquals(chunk, decodeChunk(notShrinking.encode(chunk), chunk.size))
  }

  @Test
  fun refusesAChunkEncodedInAnotherWay() {
    assertThrows(DamagedChunkException::class.java) { decodeChunk(byteArrayOf(2, 7), 1) }
    assertThrows(DamagedChunkException::class.java) { decodeChunk(ByteArray(0), 0) }
  }
}
