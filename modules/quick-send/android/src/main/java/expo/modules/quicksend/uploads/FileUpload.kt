package expo.modules.quicksend.uploads

import expo.modules.quicksend.direct.DirectEndpoint
import java.io.File

/** Where files are uploaded, and as whom. */
class UploadServer(val url: String, val sessionToken: String, val deviceId: String)

/** One file to seal and upload. `isCompressed` is what its sealed manifest tells the devices. */
class FileToUpload(
  val file: File,
  val size: Long,
  val key: ByteArray,
  val isCompressed: Boolean,
  val largestSealedSize: Long,
)

class FileUpload(
  val transferId: String,
  val server: UploadServer,
  val files: List<FileToUpload>,
  val sealedManifest: String,
  val serverDeviceIds: List<String>,
  val directEndpoints: List<DirectEndpoint>,
  /** Who gets the files, as in "all your devices". */
  val target: String,
) {
  val totalBytes = files.sumOf { it.size }
}
