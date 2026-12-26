package expo.modules.quicksend.chunks

import org.junit.Assert.assertEquals
import org.junit.Assert.assertThrows
import org.junit.Test
import java.security.GeneralSecurityException

/** The chunks in file-transfer-test-vectors.json, which the desktop app and the TypeScript code are tested against too. */
class FileChunkCipherTest {
  private val fileKey = "000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f".hexToByteArray()
  private val nonce = "a0a1a2a3a4a5a6a7a8a9aaabacadaeafb0b1b2b3b4b5b6b7".hexToByteArray()
  private val transferId = "3f2b8c1e-5d4a-4e6b-9c7d-1a2b3c4d5e6f"

  @Test
  fun sealsAFilesOnlyChunkLikeTheOtherApps() {
    val position = ChunkPosition(transferId, fileIndex = 0, chunkIndex = 0, isLastChunk = true)
    val sealed = FileChunkCipher.seal(fileKey, position, "Mexboard file chunk".toByteArray(), nonce)
    assertEquals(
      "a0a1a2a3a4a5a6a7a8a9aaabacadaeafb0b1b2b3b4b5b6b70889727fd83cd6c8410944e51410c0a84ec4f4c421372a385325187b7b9d4609e96da6",
      sealed.toHexString(),
    )
  }

  @Test
  fun sealsAnEmptyChunkInTheMiddleOfAFile() {
    val position = ChunkPosition(transferId, fileIndex = 2, chunkIndex = 7, isLastChunk = false)
    val sealed = FileChunkCipher.seal(fileKey, position, ByteArray(0), nonce)
    assertEquals(
      "a0a1a2a3a4a5a6a7a8a9aaabacadaeafb0b1b2b3b4b5b6b78fba6850ea15db2683dfeaee83de4c32",
      sealed.toHexString(),
    )
  }

  @Test
  fun opensWhatItSealed() {
    val position = ChunkPosition(transferId, fileIndex = 1, chunkIndex = 2, isLastChunk = false)
    val sealed = FileChunkCipher.seal(fileKey, position, "Mexboard".toByteArray())
    assertEquals("Mexboard", String(FileChunkCipher.open(fileKey, position, sealed)))
  }

  @Test
  fun refusesAChunkThatWasMovedOrCutShort() {
    val position = ChunkPosition(transferId, fileIndex = 1, chunkIndex = 2, isLastChunk = false)
    val sealed = FileChunkCipher.seal(fileKey, position, "Mexboard".toByteArray())
    assertThrows(GeneralSecurityException::class.java) {
      FileChunkCipher.open(fileKey, position.copy(chunkIndex = 3), sealed)
    }
    assertThrows(GeneralSecurityException::class.java) {
      FileChunkCipher.open(fileKey, position, sealed.copyOf(30))
    }
    assertThrows(DamagedChunkException::class.java) {
      FileChunkCipher.open(fileKey, position, sealed.copyOf(10))
    }
  }
}
