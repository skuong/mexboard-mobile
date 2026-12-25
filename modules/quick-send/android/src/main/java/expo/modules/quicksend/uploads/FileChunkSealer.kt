package expo.modules.quicksend.uploads

import expo.modules.quicksend.XChaCha20Poly1305
import java.security.SecureRandom

/** Where a chunk sits, so a chunk can't be moved, reordered or cut off without it showing. */
data class ChunkPosition(
  val transferId: String,
  val fileIndex: Int,
  val chunkIndex: Int,
  val isLastChunk: Boolean,
)

/** Seals file chunks as `nonce + ciphertext + tag`, exactly like the app's file-chunk-cipher.ts. */
object FileChunkSealer {
  private val random = SecureRandom()

  /** Pass a nonce only in tests: a nonce must never be reused. */
  fun seal(key: ByteArray, position: ChunkPosition, plaintext: ByteArray, nonce: ByteArray = randomNonce()): ByteArray =
    nonce + XChaCha20Poly1305.encrypt(key, nonce, plaintext, associatedData(position))

  private fun associatedData(position: ChunkPosition): ByteArray = with(position) {
    "mexboard/v1/file-chunk/$transferId/$fileIndex/$chunkIndex/${if (isLastChunk) 1 else 0}".toByteArray()
  }

  private fun randomNonce() = ByteArray(XChaCha20Poly1305.NONCE_LENGTH).also(random::nextBytes)
}
