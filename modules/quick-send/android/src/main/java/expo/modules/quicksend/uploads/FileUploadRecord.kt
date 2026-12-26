package expo.modules.quicksend.uploads

import android.net.Uri
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.quicksend.Base64Url
import java.io.File

/** An upload as file-upload-module.ts passes it. */
class FileUploadRecord : Record {
  @Field val transferId: String = ""
  @Field val serverUrl: String = ""
  @Field val sessionToken: String = ""
  @Field val deviceId: String = ""
  @Field val target: String = ""
  @Field val files: List<FileToUploadRecord> = emptyList()
  @Field val sealedManifest: String = ""
  @Field val serverDeviceIds: List<String> = emptyList()
  @Field val directEndpoints: List<DirectEndpointRecord> = emptyList()

  fun toUpload() = FileUpload(
    transferId = transferId,
    server = UploadServer(serverUrl, sessionToken, deviceId),
    files = files.map { it.toFile() },
    sealedManifest = sealedManifest,
    serverDeviceIds = serverDeviceIds,
    directEndpoints = directEndpoints.map { it.toEndpoint() },
    target = target,
  )
}

class FileToUploadRecord : Record {
  @Field val uri: String = ""
  @Field val size: Long = 0
  /** The file's key in unpadded base64url. */
  @Field val key: String = ""
  @Field val isCompressed: Boolean = false
  @Field val largestSealedSize: Long = 0

  fun toFile() = FileToUpload(
    File(Uri.parse(uri).path.orEmpty()),
    size,
    Base64Url.decode(key),
    isCompressed,
    largestSealedSize,
  )
}

class DirectEndpointRecord : Record {
  @Field val deviceId: String = ""
  @Field val addresses: List<String> = emptyList()
  @Field val port: Int = 0
  @Field val certificateSha256: String = ""
  @Field val token: String = ""

  fun toEndpoint() = DirectEndpoint(deviceId, addresses, port, Base64Url.decode(certificateSha256), token)
}
