package expo.modules.quicksend.uploads

import expo.modules.quicksend.chunks.ChunkPosition
import expo.modules.quicksend.direct.DirectEndpoint
import org.junit.rules.TemporaryFolder
import java.io.File

fun TemporaryFolder.fileOf(size: Int): FileToUpload =
  fileToUpload(newFile().apply { writeBytes(ByteArray(size)) }, size.toLong())

fun fileToUpload(file: File, size: Long) =
  FileToUpload(file, size, key = ByteArray(32), isCompressed = false, largestSealedSize = size + 40)

fun uploadOf(
  vararg files: FileToUpload,
  transferId: String = "t-1",
  serverDeviceIds: List<String> = emptyList(),
  directEndpoints: List<DirectEndpoint> = emptyList(),
) = FileUpload(
  transferId,
  UploadServer("https://example.com", "token", "phone"),
  files.toList(),
  sealedManifest = "v1.key.manifest",
  serverDeviceIds,
  directEndpoints,
  target = "all your devices",
)

class FakeUploadApi : ServerUploadApi {
  val calls = mutableListOf<String>()
  val sealedSizes = mutableListOf<Int>()
  val failures = ArrayDeque<Exception>()
  val completeFailures = ArrayDeque<Exception>()

  override suspend fun create(upload: FileUpload, toDeviceIds: List<String>) {
    calls += "create for ${toDeviceIds.joinToString()}"
  }

  override suspend fun putChunk(position: ChunkPosition, sealedChunk: ByteArray) {
    calls += "${position.fileIndex}/${position.chunkIndex} ${position.isLastChunk}"
    failures.removeFirstOrNull()?.let { throw it }
    sealedSizes += sealedChunk.size
  }

  override suspend fun complete(transferId: String) {
    calls += "complete"
    completeFailures.removeFirstOrNull()?.let { throw it }
  }

  override suspend fun cancel(transferId: String) {
    calls += "cancel"
  }
}
