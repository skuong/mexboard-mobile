package expo.modules.quicksend.downloads

import android.net.Uri
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.quicksend.Base64Url
import expo.modules.quicksend.direct.DirectEndpointRecord
import java.io.File

/** A download as direct-download-module.ts passes it. */
class DirectDownloadRecord : Record {
  @Field val transferId: String = ""
  @Field val endpoint: DirectEndpointRecord = DirectEndpointRecord()
  @Field val files: List<FileToReceiveRecord> = emptyList()

  fun toDownload() = DirectDownload(transferId, files.map { it.toFile() })
}

class FileToReceiveRecord : Record {
  @Field val uri: String = ""
  @Field val size: Long = 0
  /** The file's key in unpadded base64url. */
  @Field val key: String = ""
  @Field val isCompressed: Boolean = false

  fun toFile() = FileToReceive(File(Uri.parse(uri).path.orEmpty()), size, Base64Url.decode(key), isCompressed)
}
