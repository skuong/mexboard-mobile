package expo.modules.quicksend.chunks

import com.github.luben.zstd.Zstd

class DamagedChunkException : Exception("A chunk doesn't hold what its file's description says")

/** Turns a compressed file's chunk back into the original bytes, exactly like the app's chunk-compression.ts. */
fun decodeChunk(
  encoded: ByteArray,
  expectedLength: Int,
  decompress: (ByteArray, Int) -> ByteArray = Zstd::decompress,
): ByteArray {
  val body = encoded.drop(1).toByteArray()
  return when (encoded.firstOrNull()) {
    UNCOMPRESSED_CHUNK -> body
    ZSTD_CHUNK -> decompress(body, expectedLength)
    else -> throw DamagedChunkException()
  }
}
