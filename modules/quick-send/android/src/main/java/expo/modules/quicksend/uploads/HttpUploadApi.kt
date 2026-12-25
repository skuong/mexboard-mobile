package expo.modules.quicksend.uploads

import kotlinx.coroutines.suspendCancellableCoroutine
import okhttp3.Call
import okhttp3.Callback
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import okhttp3.Response
import org.json.JSONObject
import java.io.IOException
import java.util.concurrent.TimeUnit
import kotlin.coroutines.resume
import kotlin.coroutines.resumeWithException

/** The routes under /api/file-transfers, the same ones the app's file-transfer-api.ts uses. */
class HttpUploadApi(private val server: UploadServer) : UploadApi {
  override suspend fun putChunk(position: ChunkPosition, sealedChunk: ByteArray) {
    val path = "${position.transferId}/files/${position.fileIndex}/chunks/${position.chunkIndex}"
    send(request(path).put(sealedChunk.toRequestBody(BINARY)))
  }

  override suspend fun complete(transferId: String) {
    send(request("$transferId/complete").post("{}".toRequestBody(JSON)))
  }

  override suspend fun cancel(transferId: String) {
    send(request(transferId).delete())
  }

  private fun request(path: String) = Request.Builder()
    .url("${server.url}/api/file-transfers/$path")
    .header("Authorization", "Bearer ${server.sessionToken}")
    .header("X-Mexboard-Device-Id", server.deviceId)

  private suspend fun send(request: Request.Builder) {
    client.newCall(request.build()).await().use { response ->
      if (!response.isSuccessful) throw UploadRefusedException(reasonOf(response), response.code)
    }
  }

  private fun reasonOf(response: Response): String =
    runCatching { JSONObject(response.body!!.string()).getString("reason") }
      .getOrDefault(UploadFailure.UNNAMED)

  private companion object {
    val BINARY = "application/octet-stream".toMediaType()
    val JSON = "application/json".toMediaType()

    /** A chunk is 4 MiB, which a slow connection needs time for. */
    val client = OkHttpClient.Builder()
      .writeTimeout(60, TimeUnit.SECONDS)
      .readTimeout(60, TimeUnit.SECONDS)
      .build()
  }
}

/** Runs the request, and drops the connection when the coroutine is cancelled. */
private suspend fun Call.await(): Response = suspendCancellableCoroutine { continuation ->
  continuation.invokeOnCancellation { cancel() }
  enqueue(object : Callback {
    override fun onResponse(call: Call, response: Response) =
      continuation.resume(response) { _, unused, _ -> unused.close() }

    override fun onFailure(call: Call, e: IOException) = continuation.resumeWithException(e)
  })
}
