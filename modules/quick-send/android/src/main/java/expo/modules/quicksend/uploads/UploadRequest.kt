package expo.modules.quicksend.uploads

import kotlinx.coroutines.suspendCancellableCoroutine
import okhttp3.Call
import okhttp3.Callback
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody
import okhttp3.RequestBody.Companion.toRequestBody
import okhttp3.Response
import org.json.JSONObject
import java.io.IOException
import kotlin.coroutines.resume
import kotlin.coroutines.resumeWithException

private val BINARY = "application/octet-stream".toMediaType()
private val JSON = "application/json".toMediaType()

fun binaryBody(bytes: ByteArray): RequestBody = bytes.toRequestBody(BINARY)

fun jsonBody(json: JSONObject = JSONObject()): RequestBody = json.toString().toRequestBody(JSON)

suspend fun OkHttpClient.send(request: Request) {
  newCall(request).await().use { response ->
    if (!response.isSuccessful) throw UploadRefusedException(reasonOf(response), response.code)
  }
}

private fun reasonOf(response: Response): String =
  runCatching { JSONObject(response.body!!.string()).getString("reason") }
    .getOrDefault(UploadFailure.UNNAMED)

private suspend fun Call.await(): Response = suspendCancellableCoroutine { continuation ->
  continuation.invokeOnCancellation { cancel() }
  enqueue(object : Callback {
    override fun onResponse(call: Call, response: Response) =
      continuation.resume(response) { _, unused, _ -> unused.close() }

    override fun onFailure(call: Call, e: IOException) = continuation.resumeWithException(e)
  })
}
