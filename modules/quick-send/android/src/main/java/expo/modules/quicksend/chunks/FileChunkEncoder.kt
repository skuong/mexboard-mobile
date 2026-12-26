package expo.modules.quicksend.chunks

import com.github.luben.zstd.Zstd

/**
 * Encodes one compressed file's chunks in order, exactly like the app's
 * compression-policy.ts: each starts with a byte that says whether the chunk
 * is compressed, and the first decides whether the rest are worth trying.
 */
class FileChunkEncoder(private val compress: (ByteArray) -> ByteArray = ::compressWithZstd) {
  private var keepsCompressing = true
  private var hasEncodedAChunk = false

  fun encode(plaintext: ByteArray): ByteArray {
    val encoded = encodeChunk(plaintext)
    if (!hasEncodedAChunk) {
      hasEncodedAChunk = true
      keepsCompressing = 1 - encoded.size.toDouble() / plaintext.size.coerceAtLeast(1) >= MIN_FIRST_CHUNK_SAVING
    }
    return encoded
  }

  private fun encodeChunk(plaintext: ByteArray): ByteArray {
    if (keepsCompressing) {
      val compressed = compress(plaintext)
      if (compressed.size < plaintext.size) return byteArrayOf(ZSTD_CHUNK) + compressed
    }
    return byteArrayOf(UNCOMPRESSED_CHUNK) + plaintext
  }

  private companion object {
    const val MIN_FIRST_CHUNK_SAVING = 0.05
  }
}

internal const val UNCOMPRESSED_CHUNK: Byte = 0
internal const val ZSTD_CHUNK: Byte = 1

private const val ZSTD_LEVEL = 3

private fun compressWithZstd(plaintext: ByteArray): ByteArray = Zstd.compress(plaintext, ZSTD_LEVEL)
