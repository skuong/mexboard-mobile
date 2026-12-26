package expo.modules.quicksend.chunks

/** How much of a file goes in one sealed chunk, as in the app's file-transfer-limits.ts. */
const val CHUNK_SIZE = 4 * 1024 * 1024

/** An empty file still has one chunk. */
fun countChunks(fileSize: Long): Int = ((fileSize + CHUNK_SIZE - 1) / CHUNK_SIZE).toInt().coerceAtLeast(1)
