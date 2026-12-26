package expo.modules.quicksend.uploads

import expo.modules.quicksend.chunks.ChunkPosition
import expo.modules.quicksend.chunks.countChunks
import expo.modules.quicksend.http.binaryBody
import expo.modules.quicksend.http.jsonBody
import expo.modules.quicksend.http.send
import okhttp3.OkHttpClient
import okhttp3.Request
import org.json.JSONArray
import org.json.JSONObject
import java.util.concurrent.TimeUnit

/** The routes under /api/file-transfers, the same ones the app's file-transfer-api.ts uses. */
class HttpUploadApi(private val server: UploadServer) : ServerUploadApi {
  override suspend fun create(upload: FileUpload, toDeviceIds: List<String>) {
    val transfer = JSONObject()
      .put("id", upload.transferId)
      .put("sealedManifest", upload.sealedManifest)
      .put("files", JSONArray(upload.files.map(::describe)))
      .put("toDeviceIds", JSONArray(toDeviceIds))
    client.send(request("").post(jsonBody(transfer)).build())
  }

  override suspend fun putChunk(position: ChunkPosition, sealedChunk: ByteArray) {
    val path = "/${position.transferId}/files/${position.fileIndex}/chunks/${position.chunkIndex}"
    client.send(request(path).put(binaryBody(sealedChunk)).build())
  }

  override suspend fun complete(transferId: String) {
    client.send(request("/$transferId/complete").post(jsonBody()).build())
  }

  override suspend fun cancel(transferId: String) {
    client.send(request("/$transferId").delete().build())
  }

  private fun describe(file: FileToUpload) = JSONObject()
    .put("sealedSize", file.largestSealedSize)
    .put("chunkCount", countChunks(file.size))

  private fun request(path: String) = Request.Builder()
    .url("${server.url}/api/file-transfers$path")
    .header("Authorization", "Bearer ${server.sessionToken}")
    .header("X-Mexboard-Device-Id", server.deviceId)

  private companion object {
    /** A chunk is 4 MiB, which a slow connection needs time for. */
    val client = OkHttpClient.Builder()
      .writeTimeout(60, TimeUnit.SECONDS)
      .readTimeout(60, TimeUnit.SECONDS)
      .build()
  }
}
