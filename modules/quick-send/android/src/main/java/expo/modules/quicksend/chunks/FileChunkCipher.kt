package expo.modules.quicksend.chunks

import expo.modules.quicksend.XChaCha20Poly1305
import java.security.SecureRandom

/** Where a chunk sits, so a chunk can't be moved, reordered or cut off without it showing. */
data class ChunkPosition(
  val transferId: String,
  val fileIndex: Int,
  val chunkIndex: Int,
  val isLastChunk: Boolean,
)

/** Seals and opens file chunks as `nonce + ciphertext + tag`, exactly like the app's file-chunk-cipher.ts. */
object FileChunkCipher {
  private val random = SecureRandom()

  /** Pass a nonce only in tests: a nonce must never be reused. */
  fun seal(key: ByteArray, position: ChunkPosition, plaintext: ByteArray, nonce: ByteArray = randomNonce()): ByteArray =
    nonce + XChaCha20Poly1305.encrypt(key, nonce, plaintext, associatedData(position))

  /** Fails if the chunk was changed or belongs somewhere else. */
  fun open(key: ByteArray, position: ChunkPosition, sealed: ByteArray): ByteArray {
    if (sealed.size < XChaCha20Poly1305.NONCE_LENGTH) throw DamagedChunkException()
    val nonce = sealed.copyOfRange(0, XChaCha20Poly1305.NONCE_LENGTH)
    val ciphertext = sealed.copyOfRange(nonce.size, sealed.size)
    return XChaCha20Poly1305.decrypt(key, nonce, ciphertext, associatedData(position))
  }

  private fun associatedData(position: ChunkPosition): ByteArray = with(position) {
    "mexboard/v1/file-chunk/$transferId/$fileIndex/$chunkIndex/${if (isLastChunk) 1 else 0}".toByteArray()
  }

  private fun randomNonce() = ByteArray(XChaCha20Poly1305.NONCE_LENGTH).also(random::nextBytes)
}
